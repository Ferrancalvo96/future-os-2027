# SIDE OUT.

**Build a life worth living.** A personal workspace for Ferran Calvo. Purpose. Performance. Balance.

## Start locally

Use Node.js 24, npm and a current browser.

```sh
npm ci
npm run dev
```

Open http://localhost:3000/today. Without credentials the app runs in **Local preview**. Data lives in this browser profile under `sideout-v1`. There is no sign-in, encryption at rest by the application, cross-device sync or automatic backup in this mode. Anyone using this browser profile can access it. Use Settings to export JSON before clearing site data. Store exports privately. There is no automatic import into a cloud account.

## First week

1. Open Settings → Personalize SIDE OUT or visit /onboarding. Choose priorities, essential habits and training availability. Edit units, default intention, time zone, currency, appearance, sculpture and targets in Preferences.
2. Today shows the real date in the selected zone. The three editable tasks on first use are suggestions. Select a title to change or delete it. Use the Planner stars to choose up to three daily priorities. Blank dates go to the inbox. Blank times mean all day.
3. Select Goals to edit any of ten pillars. Use Add next level on a saved goal to create an objective, monthly milestone, weekly action or daily task. Numeric progress requires distinct baseline and target values and a recorded current value. Qualitative goals have status only.
4. In Habits, use the date selector to revisit a day. Leave rest days unselected. Reminder times appear inside the open app during the selected minute. Minimum day is a lighter Today view. Inner Life has a breathing timer. Keep it open and log completion if desired.
5. Log each training session once in Performance. The planner reads those same records. Enter actual results yourself. No structured running program is prescribed. Record business snapshots and transactions in Tizona and personal transactions in Finances. A currency change filters personal totals without converting transactions. Enter each Instagram metric manually. No provider sync is implied.
6. Journal drafts save as you write. Review opens a weekly reflection and an optional monthly wheel with dated comparisons. Empty ratings stay blank. Export private entries separately in Journal.
7. The existing [Future OS board](docs/FUTURE_OS.md) remains at /vision using its original local keys, separate from SIDE OUT. That board is browser-local even with Supabase enabled. Its AI calls now require a signed-in Supabase user as well as a server key. SIDE OUT deletion does not erase those separate boards.

## Supabase and privacy

1. Use a dedicated Supabase project. Apply [the migration](supabase/migrations/202701010001_workspace.sql) once in its SQL editor as the database owner, or link the Supabase CLI and use `supabase db push`. Check both tables have RLS enabled. Do not grant anonymous users record access.
2. Enable email authentication. Set the site URL and allow exact redirect URLs for your origins ending in /today, including http://localhost:3000/today for development. Configure production email delivery. For personal use, invite the owner and disable new registrations before enabling paid features.
3. Copy .env.example to .env.local. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the project URL and public anon key. Never use the service role. Restart and open /login. Use the emailed magic link in the intended browser. Partial configuration fails closed.
4. The public page shell holds no private records. The browser checks Supabase Auth before loading data. Database RLS enforces ownership. Supabase JS handles browser sessions. Sign out on shared devices. Deletion requires typing DELETE and removes the auth user, workspace and request counters. Use only a dedicated project, since this affects the entire project identity.
5. Each owner gets one versioned JSONB workspace. First access inserts the editable defaults only when no row exists. Writes are atomic snapshots with a revision check. Changes from another device require a reload. Avoid concurrent editing. Wait for Saving to clear. If writes conflict, export the current copy before reloading and reconcile manually. The snapshot design favors small personal accounts. Split logs into indexed owner-scoped tables before scaling to large histories.

## Optional advice

Set OPENAI_API_KEY only on the server with Supabase configured. Settings offers a standalone question box. A verified access token and a database quota of 20 requests per user per hour are required for all AI calls, including /vision. The server sends the explicit question for advice. It does not attach the journal, financial records or calendar, or execute modifications. Do not paste sensitive details. Without configuration, the app labels deterministic suggestions. Configure provider budgets, monitor costs and restrict signups. Never expose the server key via NEXT_PUBLIC variables.

## Checks

```sh
npm run lint
npm test
npm run build
npm start
# In another terminal with the production app in local preview mode
npm run e2e
```

The browser tests use Playwright Core and /usr/bin/chromium by default. Set CHROME_PATH for another installation and BASE_URL for a different port. The SQL test runs PostgreSQL via PGlite with a minimal local auth schema and two user identities. To test the mocked email flow separately, use a clean environment with no real keys and start the following development server, then run `node tests/login.mjs` in another terminal.

```sh
NEXT_PUBLIC_SUPABASE_URL=https://test.invalid NEXT_PUBLIC_SUPABASE_ANON_KEY=preview npx next dev --webpack -p 3020 -H 127.0.0.1
```

For release, repeat with a private staging project and two real test accounts. Verify link delivery, logout, session expiry, cross-user isolation, revision conflicts, exports and deletion. Check a real iPhone, keyboard and screen reader before broad distribution.

## Vercel and installation

Import the repository into Vercel with the Next.js preset and Node.js 24. Use the repository root, npm ci and npm run build. Set variables separately by environment, configure the exact Auth redirect origins and rebuild after changing browser variables. Keep preview access restricted. Use HTTPS. Allow up to 180 seconds for legacy image generation. Check /today, /vision, /login and the authenticated API boundary before enabling public traffic.

Install via Add to Home Screen in iOS Safari or Install in a supporting desktop browser. The service worker caches only /offline.html. Reopening the app requires connectivity. No private responses or background write queue are stored in the service worker.

## Architecture and follow-up

See [implementation plan](docs/IMPLEMENTATION_PLAN.md) and [contributor rules](AGENTS.md). Next App Router separates layouts. The shared store spans SIDE OUT navigation. Secondary modules and Three.js load on demand. Date grouping uses local civil dates. Recurring events retain their wall time through DST. Monthly recurrences skip missing dates. Editing a recurring item changes the series. Completion dates are stored separately. Calendar sync, OAuth and Spanish localization remain future work. Extract remaining English strings into a locale catalog before adding a language switch. Keep the shared record IDs stable when introducing external calendar mappings.

## Unseen Tennis

In /content, set the planning date, then open **Unseen Tennis · The Unseen Questions**. Load Vol. 01 for four editable production briefs without an API call. The date picks the Monday–Sunday week containing it. To plan January 4, 6, 8 and 10, 2027, select January 4 before loading. Dates can be changed individually. Changing the planning date does not move existing drafts.

Configured accounts can submit one creative brief for a single Reel on the selected date or a coordinated week. Each generation consumes one authenticated quota request and may incur provider costs. OpenAI receives the typed direction and the editorial instructions. Avoid private details. No journal, metrics or previous posts are sent.

Expand each title to review copy, cover and scene prompts. Export before leaving or save the batch in one workspace update. Unsaved edits are temporary. Duplicate titles on the same date are blocked. New records are scripted Reels pending approval. Open the saved entry to set its editorial review and production stage. These are manual labels. No action uploads media, schedules an Instagram post or grants ChatGPT access to the account. Review footage and obtain permission from identifiable people before publication.
