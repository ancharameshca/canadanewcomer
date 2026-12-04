# Backend setup (one time, about 15 minutes, all in the browser)

Done by the **owner** (Ramesh), signed in to the project Google account.
Result: the website reads its content from a Google Sheet. After this, adding or
editing a checklist item is just editing a row — no code change, no deploy.

Until this is done the site keeps working on its built-in sample content.

---

## 1. Create the Sheet

1. Go to https://sheets.new
2. Rename it (top left) to **NewcomerHub-PROD**.

## 2. Add the backend script

3. In the Sheet: **Extensions → Apps Script**. A new tab opens.
4. Top left, click **Untitled project** and rename it **Newcomer Hub backend**.
5. Open https://github.com/ancharameshca/canadanewcomer/blob/main/backend/Code.gs
   and click the **Copy raw file** icon (two overlapping squares, top right of the code).
6. Back in Apps Script, in `Code.gs`: select everything (`Ctrl+A` / `Cmd+A`), paste, then **Save** (`Ctrl+S` / `Cmd+S`).

## 3. Run setup once

7. In the toolbar, pick **setup** from the function dropdown and click **Run**.
8. Google asks for permission (it is your own script):
   **Review permissions** → choose the project account → **Advanced** →
   **Go to Newcomer Hub backend (unsafe)** → **Allow**.
9. The log at the bottom says `Setup done. API key ...`. Go back to the Sheet tab and
   reload it: you now have tabs **Services, Stages, Personas, Pages, Config, Events**
   filled with the starter content, and a **Newcomer Hub** menu.

## 4. Publish it as a web app

10. In Apps Script: **Deploy → New deployment**.
11. Click the gear next to "Select type" → **Web app**. Set:
    - Description: `v1`
    - Execute as: **Me**
    - Who has access: **Anyone**
12. **Deploy**, then copy the **Web app URL** (ends in `/exec`).

> "Anyone" is needed so the website's server can call it. Every call still needs the
> secret API key, and it only returns the public checklist content.

13. Get the key: in the Sheet, **Newcomer Hub → Show API key**, copy it.
14. Quick test — paste this into a browser (replace both parts):
    `WEB_APP_URL?action=content&key=API_KEY` → you should see text starting with `{"ok":true`.

## 5. Connect the website (Vercel)

15. Vercel → project **canadanewcomer** → **Settings → Environment Variables**. Add two,
    each ticked for **Production, Preview and Development**:

    | Name | Value |
    |---|---|
    | `APPS_SCRIPT_URL` | the Web app URL from step 12 |
    | `APPS_SCRIPT_KEY` | the key from step 13 |

16. Variables only apply to new builds: **Deployments** → newest **Production** deployment →
    **⋯ → Redeploy**.
17. Open https://canadanewcomer.vercel.app — the footer no longer says
    "Sample content". That means it is reading the Sheet.

Never paste the key into GitHub, a chat, or any file in the repo.

---

## Day to day: editing content

1. Edit rows in the Sheet (for example a title in **Services**).
   - To hide an item, set `status` to `hidden` (don't delete rows others may reference).
   - `stage`: `d0`, `d1`, `w2`, `m2`. `priority`: `critical`, `soon`, `later`.
   - `audience`: `all`, or persona ids separated by commas, e.g. `work,study`.
2. **Newcomer Hub → Publish changes**.
3. The site shows it within about 5–10 minutes.

If a row is filled in wrongly (unknown stage, missing title) it is simply skipped.
If the whole Sheet can't be read, the site quietly falls back to the sample content.

## Seeing how many people use the site

Visits are counted anonymously into the **Events** tab (a random browser ID and the event
name — no names, emails or IP addresses). To see the numbers, open the Sheet and choose
**Newcomer Hub → Usage report**. It (re)builds a **Usage** tab with:

- Users today / last 7 days / last 30 days / all time
- Repeat users (came back on 2 or more different days)
- Retention D1, D7, D30 (shown once at least 10 people are in the group)
- A day-by-day table of users and new users

Run it again whenever you want fresh numbers. Don't edit the Events tab by hand.

## Updating the backend code later

When `backend/Code.gs` changes in GitHub: paste the new version into Apps Script, Save, then
**Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. The URL stays the same,
so nothing changes in Vercel. (This manual step will be automated with GitHub Actions later.)
