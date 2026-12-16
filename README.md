# AI Initiative Tracker (website)

The Evidence Action AI team's tracker.

## What's in this version

| Area | Status |
|---|---|
| Overview: needs attention and stage counts | Done |
| Initiatives board with search, region and idea family filters | Done |
| Landscape: idea families by region | Done |
| Details panel: description, team, owner, sources, similar work, same family | Done |
| Review queue of requests sent through the site's own form, with days waiting, similar work, and approve (needs owner and effort), reject, hold, undo | Done, needs a database |
| Changing stage, impact and effort | Done, needs a database |
| Live sync of the AI Team Brain sheet (10-minute cache), falling back to a saved copy | Done, needs a service account |
| Pages | `/` is the request form and "Your requests" (everyone who signs in). `/team` is the AI team's view of all requests and initiatives; only emails in `TEAM_EMAILS` can open it or decide requests. Requests are stored in Postgres (`requests` and `request_files` tables), created by `npm run db:setup`. A request can carry one example file (PDF or .docx, up to 4 MB) kept in the database; only the AI team and the sender can download it. To try the requester view locally, set `DEV_USER=someone@evidenceaction.org` |
| Sign-in | Google sign-in limited to evidenceaction.org accounts; saves record the person's email. Keep Vercel Authentication on as well |
| Not ported yet | Matrix view, idea map, Slack and Gmail pulls, Claude card drafting, pilot gate, check-ins, reuse kits, digest, backups |

Without any settings the site still runs: it shows the saved copy of the AI Team Brain (221 initiatives, as of December 7, 2026) and is read only.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in what you have
npm run dev                  # http://localhost:3000
```

## Deploy to Vercel (Evidence Action team)

1. Accept Lakshmi's invite to the Evidence Action team on Vercel (it expires December 17, 2026).
2. Put this folder in a GitHub repository, then in Vercel choose **Add New > Project**, pick the repository and keep the defaults (Next.js is detected automatically).
3. **Protect it before adding data.** In Project > Settings > Deployment Protection, turn on Vercel Authentication for all deployments, so only signed-in team members can open the site.
4. **Saving:** in Project > Storage, add a Postgres database (Neon from the Marketplace). Vercel adds `DATABASE_URL` for you. Create the tables once: put `DATABASE_URL` in `.env.local` (locally, or run `vercel env pull`) and run `npm run db:setup`.
5. **Live sheets:** ask IT for a Google Cloud service account with read-only Sheets access, share the AI Team Brain with its email as Viewer, then add `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` and `BRAIN_SHEET_ID` in Project > Settings > Environment Variables.
6. **Sign-in:** in Google Cloud, create an OAuth client (Web application) with the redirect URI `https://<your-site>/api/auth/callback`, then add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `AUTH_SECRET` (any long random string) as environment variables. The AI Team Brain sheet is in a shared drive, so add the service account to that drive (or the file) as Viewer.
7. Redeploy. The header shows "AI Team Brain: live" and "Changes are shared with the team" when both are working.

## How it's built

- `app/page.tsx`: server page; loads everything through `lib/data.ts` on each request.
- `lib/data.ts`: brain sheet (live, or `data/brain.json`), and saved requests, decisions and edits (in the database).
- `lib/sheets.ts`: reads Google Sheets with a service account, using only Node's crypto.
- `lib/parse.ts`: the same sheet parsers the artifact used, so request ids match (`REQ-…`).
- `lib/store.ts`: Postgres tables `decisions` and `edits`.
- `app/api/decisions`, `app/api/edits`: write endpoints, same-origin only, validated, off until `DATABASE_URL` is set.
- `components/Tracker.tsx`: the interface (Overview, Initiatives, Landscape, Review, details panel).

## Moving data from the artifact

Review decisions made in the artifact live in its own database. Use the artifact's Backup panel to download the JSON, then import the `requests` entries into the `decisions` table (a small import script is the next step on the list).

## Costs

Vercel Pro is $20 a month per member who deploys (the free Hobby plan is for non-commercial use only). Neon's free tier (about 0.5 GB) is plenty for this tracker to start.
