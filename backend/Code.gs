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
 *   GET ?action=content   → { ok, data: { services, stages, personas, pages, config } }
 *
 * Only rows with status "live" are returned from Services and Pages.
 * No personal data is stored or returned.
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
/* Sheet menu                                                           */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Newcomer Hub')
    .addItem('Publish changes', 'publishChanges')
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
    { key: 'default_lang', value: 'en' }
  ]
};
