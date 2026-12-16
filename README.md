# AI Initiative Tracker (website)

The Evidence Action AI team's tracker. People send AI project requests through a form; the AI team reviews requests and browses current projects.

## Features

**Request page (`/`), for everyone who signs in**
- A request form with dropdowns for team (with a typed "Other"), region, country, time saved, people reached and personal data.
- One optional example file per request: PDF or .docx, up to 4 MB, checked by its contents.
- "Your requests": the person's own requests with a status (waiting, approved, on hold, not taken forward) and the AI team's note.

**Team page (`/team`), for the AI team only**
- **Overview:** what needs attention and counts by stage.
- **Initiatives:** a board by stage, with search and region, idea family and country filters.
- **Matrix:** stage by region.
- **Landscape:** idea families by region, with a filter for families running in more than one region.
- **Review:** requests newest first, with days waiting, similar existing work, example file download, and approve (needs an owner and effort), reject, hold and undo.
- **Digest:** a plain-text summary to copy, and a CSV download of the board.
- **Details panel:** description, team, owner, country, scoping level, sources, similar work and the rest of the idea family. Stage, impact and effort can be changed, and clicking the selected option again goes back to the AI Team Brain's value.

**Sign-in and roles**
- Google sign-in limited to evidenceaction.org accounts. Decisions and edits record the person's email.
- The AI team is a list of emails (`TEAM_EMAILS`). Everyone else can only use the request page, and only sees their own requests.

**Data**
- Current projects come from the AI Team Brain Google Sheet (cached for 10 minutes), including its Sources and Categories tabs. If the sheet can't be read, the site uses a saved copy (`data/brain.json`, 221 initiatives as of December 7, 2026).
- Requests, decisions, edits and example files are stored in Postgres. Without a database the site is read only.

## Run it locally

Needs Node 20 or newer.

```bash
npm install
cp .env.example .env.local   # fill in what you have
npm run dev                  # http://localhost:3000
```

Without any settings the site runs on the saved copy, as a stand-in user (`local@dev`) who counts as the AI team, with no sign-in.

| To get | Set in `.env.local` |
|---|---|
| Google sign-in | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET` (any long random string). In Google Cloud, create a Web application OAuth client with the redirect URI `<site>/api/auth/callback`, for example `http://localhost:3000/api/auth/callback`. |
| The AI team | `TEAM_EMAILS`, comma separated. |
| Live AI Team Brain | `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `BRAIN_SHEET_ID`. Share the sheet with the service account as Viewer. If the sheet is in a shared drive, add the account to the drive. |
| Saving to a database | `DATABASE_URL` (a Postgres connection string, for example from Neon), then run `npm run db:setup` once. It creates the `requests`, `request_files`, `decisions` and `edits` tables and is safe to run again. |

For local testing only:
- `LOCAL_STORE=1` saves requests, decisions and files to `data/local-state.json` and `data/uploads` instead of a database. It switches itself off in production.
- `DEMO_DATA=1` shows four made-up requests in Review while there are no real ones.
- `DEV_USER=someone@evidenceaction.org` pretends to be that person when sign-in isn't set up, so you can try the request page as a requester.

In production, the site shows a "sign-in isn't set up" page until the sign-in settings are added.

## Tests

```bash
npm test
```

Needs Node 22.18 or newer.

## How it's built

- `app/page.tsx` and `components/RequestPage.tsx`: the request page.
- `app/team/page.tsx` and `components/Tracker.tsx`: the AI team page.
- `lib/data.ts`: loads the Brain (live or saved copy), requests, decisions and edits.
- `lib/sheets.ts`: reads Google Sheets with a service account, using only Node's crypto.
- `lib/parse.ts`: parsers for the Brain, Sources and Categories tabs.
- `lib/store.ts`: Postgres access, plus the local file store for development.
- `lib/auth.ts`, `lib/roles.ts`, `lib/guard.ts`: sign-in, the team list and checks on write requests.
- `lib/requestForm.ts`, `lib/upload.ts`: request validation and file checks.
- `app/api/requests`, `app/api/decisions`, `app/api/edits`: write endpoints. They accept same-origin requests from signed-in users only. Decisions and edits are for the AI team only.
- `app/api/requests/[id]/file`: example file download for the AI team and the sender.
- `app/api/auth/*`: Google sign-in and sign-out.
