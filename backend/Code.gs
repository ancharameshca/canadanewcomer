/**
 * Newcomer Hub — Google Apps Script backend (SPEC.md §7.1).
 *
 * Lives inside the Google Sheet (Extensions → Apps Script). The Sheet is the database:
 * edit rows, then use the "Newcomer Hub → Publish changes" menu.
 *
 * One-time setup: see docs/BACKEND_SETUP.md.
 *   1. Paste this file into the Apps Script editor and Save.
 *   2. Run `setup` once (creates tabs, loads starter content, creates the API key).
 *   3. Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 *
 * Endpoints (all need ?key=<API_KEY>):
 *   GET  ?action=content  → { ok, data: { services, stages, personas, pages, config } }
 *   POST ?action=event    body { events: [...] } → appends anonymous rows to Events (SPEC.md §8)
 *
 * Only rows with status "live" are returned from Services and Pages.
 * No personal data is stored or returned: Events holds only a random browser ID,
 * the event name, and coarse context (service, stage, persona, region).
 *
 * "Newcomer Hub → Usage report" fills the Usage tab: users, repeat users, retention.
 */

var CACHE_KEY = 'content_v1';
var CACHE_SECONDS = 300;

var TABS = {
  Services: ['id', 'title', 'summary', 'type', 'body_markdown', 'url', 'stage', 'priority', 'audience',
             'regions', 'lang', 'status', 'sort', 'price_cad', 'billing', 'installments_n', 'stripe_link',
             'reviewed_by', 'updated_at'],
  Stages: ['id', 'label', 'sub', 'day_from', 'day_to', 'order'],
  Personas: ['id', 'label', 'icon', 'order', 'show_settling_stages'],
  Pages: ['slug', 'title', 'body_markdown', 'lang', 'status'],
  Config: ['key', 'value'],
  Events: ['ts', 'anon_id', 'event', 'service_id', 'stage', 'persona', 'region']
};

/* ------------------------------------------------------------------ */
/* Web app                                                              */
/* ------------------------------------------------------------------ */

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!checkKey_(p.key)) return json_({ ok: false, error: 'unauthorized' });

  try {
    if (p.action === 'content') return json_({ ok: true, data: getContent_() });
    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  }
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (!checkKey_(p.key)) return json_({ ok: false, error: 'unauthorized' });

  try {
    if (p.action === 'event') {
      var body = JSON.parse((e.postData && e.postData.contents) || '{}');
      return json_({ ok: true, data: { saved: appendEvents_(body.events) } });
    }
    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  }
}

function checkKey_(given) {
  var key = PropertiesService.getScriptProperties().getProperty('API_KEY');
  return !!key && given === key;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getContent_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get(CACHE_KEY);
  if (hit) return JSON.parse(hit);

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var isLive = function (r) { return String(r.status).trim().toLowerCase() === 'live'; };
  var config = {};
  rows_(ss, 'Config').forEach(function (r) { if (r.key) config[r.key] = r.value; });

  var data = {
    services: rows_(ss, 'Services').filter(isLive),
    stages: rows_(ss, 'Stages'),
    personas: rows_(ss, 'Personas'),
    pages: rows_(ss, 'Pages').filter(isLive),
    config: config
  };

  var text = JSON.stringify(data);
  if (text.length < 90000) cache.put(CACHE_KEY, text, CACHE_SECONDS); // CacheService limit is 100 KB
  return data;
}

/** Reads a tab as an array of objects keyed by the header row. Values are the text shown in the Sheet. */
function rows_(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getDisplayValues();
  var headers = values[0].map(function (h) { return String(h).trim(); });
  var out = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (!String(row[0]).trim()) continue; // skip rows with an empty first column
    var obj = {};
    for (var j = 0; j < headers.length; j++) if (headers[j]) obj[headers[j]] = row[j];
    out.push(obj);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Telemetry (SPEC.md §8) — anonymous only                              */
/* ------------------------------------------------------------------ */

var EVENT_NAMES = ['landing', 'welcome_done', 'view_service', 'start_service', 'complete_service'];
var ANON_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
var SLUG_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
var REPORT_TZ = 'America/Edmonton';

/** Validates a batch (max 20) against the allow-list and appends it. Returns the number saved. */
function appendEvents_(events) {
  if (!Array.isArray(events)) return 0;
  var ts = new Date().toISOString();
  var rows = [];
  events.slice(0, 20).forEach(function (ev) {
    if (!ev || typeof ev !== 'object') return;
    var anon = String(ev.anon_id || '');
    var name = String(ev.event || '');
    if (!ANON_ID_RE.test(anon) || EVENT_NAMES.indexOf(name) < 0) return;
    var slug = function (v) { v = String(v || ''); return SLUG_RE.test(v) ? v : ''; };
    var region = String(ev.region || '');
    rows.push([ts, anon, name, slug(ev.service_id), slug(ev.stage), slug(ev.persona),
               /^[A-Z]{2}$/.test(region) ? region : 'unknown']);
  });
  if (!rows.length) return 0;

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Events');
    if (!sheet) throw new Error('Events tab missing — run setup');
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length)
      .setNumberFormat('@') // keep the ISO timestamp as text
      .setValues(rows);
  } finally {
    lock.releaseLock();
  }
  return rows.length;
}

/**
 * Builds the Usage tab from Events (SPEC.md §8.3). Days are calendar days in Calgary time.
 * Retention cohorts smaller than 10 users are hidden (SPEC.md §8.4).
 */
function usageReport() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var events = rows_(ss, 'Events');
  var dayOf = function (iso) { return Utilities.formatDate(new Date(iso), REPORT_TZ, 'yyyy-MM-dd'); };
  var today = Utilities.formatDate(new Date(), REPORT_TZ, 'yyyy-MM-dd');
  var dayNum = function (d) { return Math.round(Date.parse(d + 'T00:00:00Z') / 86400000); };
  var t = dayNum(today);

  var days = {};        // anon_id -> { day: true }
  var byDay = {};       // day -> { anon_id: true }
  events.forEach(function (r) {
    if (!r.anon_id || !r.ts || isNaN(Date.parse(r.ts))) return;
    var d = dayOf(r.ts);
    (days[r.anon_id] = days[r.anon_id] || {})[d] = true;
    (byDay[d] = byDay[d] || {})[r.anon_id] = true;
  });

  var ids = Object.keys(days);
  var first = {};
  ids.forEach(function (id) { first[id] = Object.keys(days[id]).sort()[0]; });
  var activeWithin = function (n) {
    return ids.filter(function (id) {
      return Object.keys(days[id]).some(function (d) { return t - dayNum(d) < n; });
    }).length;
  };
  var repeat = ids.filter(function (id) { return Object.keys(days[id]).length >= 2; }).length;

  var retention = function (n) {
    var cohort = ids.filter(function (id) { return t - dayNum(first[id]) >= n; });
    if (cohort.length < 10) return ['not enough data yet', cohort.length];
    var back = cohort.filter(function (id) {
      var target = Utilities.formatDate(new Date((dayNum(first[id]) + n) * 86400000), 'UTC', 'yyyy-MM-dd');
      return days[id][target];
    }).length;
    return [Math.round((back / cohort.length) * 100) + '%', cohort.length];
  };

  var out = [
    ['Usage report', 'Updated ' + Utilities.formatDate(new Date(), REPORT_TZ, 'yyyy-MM-dd HH:mm') + ' (Calgary time)', ''],
    ['', '', ''],
    ['Metric', 'Value', 'Notes'],
    ['Users today', activeWithin(1), 'Distinct browsers'],
    ['Users, last 7 days', activeWithin(7), ''],
    ['Users, last 30 days', activeWithin(30), ''],
    ['Users, all time', ids.length, ''],
    ['Repeat users', repeat, 'Came back on 2+ different days'],
  ];
  [1, 7, 30].forEach(function (n) {
    var r = retention(n);
    out.push(['Retention D' + n, r[0], 'Share back exactly ' + n + ' day(s) after first visit · cohort ' + r[1]]);
  });
  out.push(['', '', ''], ['Date', 'Users', 'New users']);
  Object.keys(byDay).sort().reverse().slice(0, 60).forEach(function (d) {
    var users = Object.keys(byDay[d]);
    out.push([d, users.length, users.filter(function (id) { return first[id] === d; }).length]);
  });

  var sheet = ss.getSheetByName('Usage') || ss.insertSheet('Usage');
  sheet.clear();
  sheet.getRange(1, 1, out.length, 3).setValues(out);
  sheet.getRange(1, 1).setFontWeight('bold').setFontSize(14);
  sheet.getRange(3, 1, 1, 3).setFontWeight('bold');
  sheet.getRange(out.length - Math.min(Object.keys(byDay).length, 60), 1, 1, 3).setFontWeight('bold');
  sheet.autoResizeColumns(1, 3);
  ss.setActiveSheet(sheet);
}

/* ------------------------------------------------------------------ */
/* Sheet menu                                                           */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Newcomer Hub')
    .addItem('Publish changes', 'publishChanges')
    .addItem('Usage report', 'usageReport')
    .addItem('Show API key', 'showApiKey')
    .addToUi();
}

function publishChanges() {
  CacheService.getScriptCache().remove(CACHE_KEY);
  SpreadsheetApp.getActiveSpreadsheet().toast(
    'Published. The website shows your changes within about 5–10 minutes.', 'Newcomer Hub', 8);
}

function showApiKey() {
  var key = PropertiesService.getScriptProperties().getProperty('API_KEY') || '(none — run setup first)';
  SpreadsheetApp.getUi().alert('API key (paste into Vercel as APPS_SCRIPT_KEY):\n\n' + key);
}

/* ------------------------------------------------------------------ */
/* One-time setup                                                       */
/* ------------------------------------------------------------------ */

/**
 * Safe to run more than once: creates missing tabs and headers, seeds only empty tabs,
 * and keeps an existing API key.
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  Object.keys(TABS).forEach(function (name) {
    var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, TABS[name].length).setValues([TABS[name]]).setFontWeight('bold');
      sheet.setFrozenRows(1);
      // Keep everything as plain text so Sheets doesn't turn "1-2" into dates etc.
      sheet.getRange(1, 1, sheet.getMaxRows(), TABS[name].length).setNumberFormat('@');
    }
    var seed = SEED[name];
    if (seed && sheet.getLastRow() === 1) {
      var rows = seed.map(function (obj) {
        return TABS[name].map(function (h) { return obj[h] === undefined ? '' : String(obj[h]); });
      });
      sheet.getRange(2, 1, rows.length, TABS[name].length).setValues(rows);
    }
  });

  var blank = ss.getSheetByName('Sheet1');
  if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);

  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('API_KEY')) {
    props.setProperty('API_KEY', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
  }

  CacheService.getScriptCache().remove(CACHE_KEY);
  console.log('Setup done. API key (use as APPS_SCRIPT_KEY in Vercel): ' + props.getProperty('API_KEY'));
}

/* ------------------------------------------------------------------ */
/* Starter content (same as the website's built-in sample)              */
/* ------------------------------------------------------------------ */

var SETTLERS = 'work,study,family,pr,other';
var VISITORS = 'visit,business';
var TODAY = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd');

function svc_(id, stage, priority, audience, sort, title, summary, url) {
  return { id: id, title: title, summary: summary, type: url ? 'link' : 'guide', url: url || '',
           stage: stage, priority: priority, audience: audience, regions: 'all', lang: 'en',
           status: 'live', sort: sort, updated_at: TODAY };
}

var SEED = {
  Stages: [
    { id: 'd0', label: 'Day 0', sub: 'Your first 2 days', day_from: 0, day_to: 2, order: 1 },
    { id: 'd1', label: 'Week 1', sub: 'Days 3 – 7', day_from: 3, day_to: 7, order: 2 },
    { id: 'w2', label: 'Month 1', sub: 'Days 8 – 30', day_from: 8, day_to: 30, order: 3 },
    { id: 'm2', label: 'Beyond', sub: 'After your first month', day_from: 31, day_to: '', order: 4 }
  ],
  Personas: [
    { id: 'work', label: 'Came for a job', icon: '💼', order: 1, show_settling_stages: 'TRUE' },
    { id: 'study', label: 'Student', icon: '🎓', order: 2, show_settling_stages: 'TRUE' },
    { id: 'family', label: 'Joined family', icon: '👨‍👩‍👧', order: 3, show_settling_stages: 'TRUE' },
    { id: 'pr', label: 'Permanent resident', icon: '🏠', order: 4, show_settling_stages: 'TRUE' },
    { id: 'visit', label: 'Visiting / tourist', icon: '🧳', order: 5, show_settling_stages: 'FALSE' },
    { id: 'business', label: 'Business trip', icon: '🤝', order: 6, show_settling_stages: 'FALSE' },
    { id: 'other', label: 'Something else', icon: '✨', order: 7, show_settling_stages: 'TRUE' }
  ],
  Services: [
    svc_('phone-sim', 'd0', 'critical', 'all', 1, 'Get a Canadian phone number', 'A local SIM or eSIM so banks, employers and landlords can reach you.'),
    svc_('temp-stay', 'd0', 'critical', SETTLERS, 2, 'Confirm where you sleep tonight', "Have your first address written down — you'll need it for almost every form."),
    svc_('transit', 'd0', 'soon', 'all', 3, 'Get around: transit card', 'Buy a transit card for your city instead of paying cash fares.'),
    svc_('emergency', 'd0', 'critical', 'all', 4, 'Know the emergency numbers', '911 for emergencies. 811 for non-urgent health advice in most provinces.'),
    svc_('travel-insurance', 'd0', 'critical', VISITORS, 5, 'Check your travel insurance', "Visitors aren't covered by provincial health plans — keep your policy handy."),
    svc_('sin', 'd1', 'critical', 'work,study,pr,family,other', 1, 'Apply for your SIN', 'Your Social Insurance Number is needed to work and to get paid.', 'https://www.canada.ca/en/employment-social-development/services/sin.html'),
    svc_('bank', 'd1', 'critical', SETTLERS, 2, 'Open a bank account', 'Most big banks have newcomer packages with no monthly fees for a year.'),
    svc_('health-card', 'd1', 'critical', SETTLERS, 3, 'Apply for your provincial health card', 'In Ontario this is OHIP. Apply in person at ServiceOntario with your documents.'),
    svc_('local-sights', 'd1', 'later', VISITORS, 4, 'Things to see nearby', 'A short list of free places worth a visit in your city.'),
    svc_('housing', 'w2', 'critical', SETTLERS, 1, 'Find longer-term housing', 'How renting works, what a lease includes, and red flags to avoid.'),
    svc_('credit', 'w2', 'soon', SETTLERS, 2, 'Start building credit history', 'A secured credit card used lightly is the usual first step.'),
    svc_('family-doctor', 'w2', 'soon', SETTLERS, 3, 'Register for a family doctor', "Join your province's waitlist early — it can take a while."),
    svc_('school', 'w2', 'critical', 'family,pr', 4, 'Enrol children in school', 'Contact your local school board to register.'),
    svc_('drivers-licence', 'm2', 'soon', SETTLERS, 1, "Exchange your driver's licence", "Some countries' licences can be exchanged; others need a road test."),
    svc_('taxes', 'm2', 'soon', SETTLERS, 2, 'File your first tax return', 'Filing unlocks benefits like the GST/HST credit, even with low income.'),
    svc_('community', 'm2', 'later', 'all', 3, 'Meet your community', 'Newcomer centres, language classes and local groups.')
  ],
  Config: [
    { key: 'site_name', value: 'Newcomer Hub' },
    { key: 'tagline', value: 'Your first days in Canada, one step at a time.' },
    { key: 'banner_text', value: '' },
    { key: 'default_lang', value: 'en' },
    { key: 'contact_email', value: 'info.new2calgary@gmail.com' }
  ]
};
