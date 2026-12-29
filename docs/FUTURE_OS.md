# Future OS 2027

A visual planner for the Handshake AI Skills Studio × OpenAI 2027 Vision Board Challenge. Built with Next.js App Router, TypeScript, React and Tailwind CSS.

## Run locally

Use Node.js 22 or 24 and npm.

```sh
npm ci
npm run dev
```

Visit http://localhost:3000/vision. No credentials are needed. Try opening a photo, checking a monthly action and reviewing Progress. Export downloads a PNG with goal titles and completion percentages.

Select **Demo mode → Open personal board** to start with your own outcome, motivation, life area and image. The workspace menu switches between the sample and personal boards. Choose **Roadmap → Edit goal → Edit monthly actions** to refine each step. Editing a title preserves the existing plan. Each checked action counts equally toward progress.

## Optional OpenAI integration

Configure Supabase, sign in via /login and set OPENAI_API_KEY in an untracked .env.local file as described in the SIDE OUT README. Never prefix the variable with NEXT_PUBLIC_. Choose **Demo mode → Switch to AI mode**. This setting resets on refresh to avoid unexpected charges.

- Create goal requests twelve actions planned backwards from December 2027 through the Responses API using gpt-4.1-mini.
- Generate image requests a square photo from gpt-image-1. Generate each goal image separately before saving. Access may require organization verification.
- Future Self uses goal context, progress and recent conversation. Chat is temporary and clears on navigation.
- Demo mode uses bundled photographs, editable templates and scripted replies. It never sends goal content to OpenAI.

Goals, compressed images and progress use localStorage on this browser and origin. Storage is finite and unencrypted. Clearing site data removes both boards. PNG exports are visual snapshots only.

## Production and tests

```sh
npm run build
npm start
# In another terminal
node test.mjs
```

The Playwright smoke test uses a fresh browser context. Set CHROME_PATH to a Chromium executable if it differs from /usr/bin/chromium. Set BASE_URL for a different local port. Tests cover the demo, not paid model calls.

## Vercel

Import this GitHub repository as a Next.js project, keep the root directory and default build settings, then deploy. Leave OPENAI_API_KEY unset for a public demo. For private AI use, enable deployment protection before adding the secret in Vercel project settings and redeploy. Allow up to 180 seconds for generation. The shared route verifies Supabase users and applies per-user quotas. Protect access and configure spending controls before enabling paid requests. AI mode transmits the relevant goal details or chat to OpenAI.

## Photography

Bundled demo images from [Unsplash](https://unsplash.com/license), in category order.
- https://images.unsplash.com/photo-1469474968028-56623f02e42e
- https://images.unsplash.com/photo-1499750310107-5fef28a66643
- https://images.unsplash.com/photo-1533105079780-92b9be482077
- https://images.unsplash.com/photo-1552674605-db6ffd4facb5
- https://images.unsplash.com/photo-1600210492486-724fe5c67fb0
- https://images.unsplash.com/photo-1470770841072-f978cf4d019e
