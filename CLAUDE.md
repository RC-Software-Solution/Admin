# RC Admin: notes for AI agents

The web console RC staff use: approvals, sessions and stock, orders, unpaid orders, reports. React, Vite and TypeScript.

RC is a meal-ordering platform in Sri Lanka, paid cash on delivery. It spans four repos in the RC-Software-Solution org, usually cloned side by side in one `RC/` folder: `Backend`, `Admin`, `Frontend-Customer` and `Frontend-Delivery`.

**Read `../Backend/docs/HANDOVER.md` first** (the `Backend` repo is private). It has the current status, decisions, machine setup and open items for all four repos.

## Rules
- **This repo is public.** Never commit secrets, test logins, client documents or personal details. Those that belong in git go in `Backend`.
- One branch and one PR per piece of work, from `main`. Don't push or merge unless asked: the owner merges.
- Chats and agent memory don't survive a change of laptop or account. Commit plans and prototypes, and record decisions in `Backend/docs/HANDOVER.md`.

## Commands
```bash
npm ci
npm run dev -- --port 5173     # needs the Backend running in Docker
npx tsc -b && npm run lint && npm test
npm run build                  # needs all five VITE_*_API set to https:// URLs, see .env.example
node scripts/check-bundle.mjs dist
```

## Good to know
- Order times are shown in Colombo time, not UTC.
- The `#REF` on orders (`src/utils/shortRef.ts`) must match what the driver app shows: kitchen staff write it on each parcel.
- A dish description with one item per line shows as a list in the customer app. Keep the line breaks when saving.
- Deployment (S3, CloudFront, security headers) is in `deploy/`. `OVERVIEW.md` is out of date.
