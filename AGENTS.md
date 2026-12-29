# SIDE OUT

- Preserve the Future OS route and local keys. Keep database changes in forward migrations. Never reseed existing accounts.
- Use strict TypeScript and Prettier. Keep date, recurrence and calculation logic pure. Use civil dates for planned events and instants for elapsed time. Reuse the shared record editor and semantic controls.
- Keep English copy ready for extraction. Follow the light and dark tokens. Keep Today uncluttered, with three focus items maximum. Support keyboard navigation, reduced motion and small screens. Never score personal worth or invent progress.
- Enforce ownership with Supabase RLS. Never commit secrets, log private data, cache authenticated responses, or transmit journal entries to AI. Confirm destructive actions. Local preview is device-only.
- Run npm run lint, npm test, npm run build and npm run e2e against a production server. Test isolation for schema changes. Report untested integrations.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
