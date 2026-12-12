# Local setup

## Requirements

- Node.js 20 or later
- PostgreSQL
- Neo4j

## Environment

Create a `.env` file in the project root for your local or preview databases:

```bash
# Pooled connection (PgBouncer or the provider's pooler) — used by the app itself.
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/namaq?pgbouncer=true"
# Direct connection — used by Prisma migrations, which a pooler can't run.
DATABASE_URL_UNPOOLED="postgresql://USER:PASSWORD@HOST:5432/namaq"

NEO4J_URI="neo4j+s://YOUR-INSTANCE.databases.neo4j.io"
NEO4J_USERNAME="neo4j"
NEO4J_PASSWORD="YOUR_PASSWORD"
# Optional; defaults to neo4j
NEO4J_DATABASE="neo4j"
```

## Install and run

`src/generated/prisma` is gitignored and only exists after `prisma generate`,
which `npm install`'s `postinstall` hook runs. A checkout that skips
`npm install`, such as a git worktree sharing another checkout's
`node_modules`, needs `npm run db:generate` run by hand before `tsc` or the app will
resolve `@prisma/client`.

```bash
npm install
npm run db:generate
npm run db:push
npm run dev
```

The party quiz needs its Cloudflare Worker running beside the app
([ADR 0031](adr/0031-a-live-party-runs-in-one-durable-object.md)). Run
`npm install --prefix party` once, then `npm run party:dev` in a second
terminal. It listens on http://localhost:8787, where the app looks when
`NEXT_PUBLIC_PARTY_URL` is unset. It builds each party's questions with the live
site's `/api/quiz`. To use your local app instead, run
`npm run party:dev -- --var APP_URL:http://localhost:3000`.

Open [http://localhost:3000](http://localhost:3000). Use `npm run build` for a production build and `npx tsc --noEmit` for a TypeScript check.

The repository no longer fills PostgreSQL or Neo4j from `data/` (owner,
2026-12-12); the website pages that read them are frozen until release 2. The
last version of the seed, projection, sync and layout scripts is at commit
`2e85fa70`.

## Git worktrees

In a worktree, reuse the main checkout's `.env` through a symlink. Preserve any
existing file. You can also symlink its `node_modules` when neither `package.json`
nor the lockfile has changed. Otherwise, install the worktree's dependencies.
Run `npm run db:generate` in the worktree to create its generated Prisma client.

## Verification

Before considering a change finished, run:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

For data authoring and synchronization, follow [Data pipelines](data-pipelines.md).
For contribution rules, read [AGENTS.md](../AGENTS.md).
