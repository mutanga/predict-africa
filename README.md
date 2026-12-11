# Predict.Africa

An Africa-focused prediction practice website built with React 19, TypeScript, Tailwind CSS 4, Express, tRPC, Drizzle/MySQL and Manus OAuth.

## Current source snapshot

This repository contains the current source from managed project checkpoint `2f29d386`, exported on 11 December 2026. It includes 52 clearly labelled practice questions, African and European domestic football leagues, 20 commodity products, and 10 Premier League match questions for 12–14 December 2026.

Predict Points (PP) are free practice points: each authenticated user receives one initial 10,000 PP grant. PP cannot be purchased, transferred, redeemed or converted into money. Deposits, withdrawals and real-money payment integrations remain disabled.

Market probabilities and chart histories are illustrative, not live odds. Premier League kickoff times are a sourced static snapshot; fixture forecasts close at the stored kickoff. Live results, automatic settlement and automatic fixture updates are not implemented.

## Development

Use Node.js 22.12 or newer and the pnpm version declared in `package.json`.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Configure the database, authentication and any enabled managed services before using their features. Keep credentials in local environment configuration or your hosting provider's secret store, never in source control. The application references its environment configuration in `server/_core/env.ts` and `drizzle.config.ts`.

Validation and production commands:

```sh
pnpm test
pnpm check
pnpm build
pnpm start
```

The source snapshot previously passed 247 automated tests, four opt-in live database integration tests, TypeScript checks, production build and responsive browser regressions. Live integration tests require an appropriately configured test database and are not enabled by default.

## Deployment and safety

This is a Node application, not a static website that can simply be uploaded to `public_html`. Self-hosting requires a compatible Node hosting process, MySQL-compatible database, reviewed migrations, production secrets, HTTPS, OAuth callback configuration and configured or replacement managed-storage services. cPanel hosting must support a compatible Node application runtime.

Do not run migrations blindly against an existing production database. The portable Supabase/PostgreSQL migration is provided for review and was not applied to the managed project.

The public export excludes environment files, credentials, private runtime/database-query records, dependencies, build outputs and historical managed-project Git commits. The existing managed website and its database are unchanged by this repository export.

See [PHASE1-REPORT.md](PHASE1-REPORT.md) for implementation details, source provenance, validation results and outstanding dependencies. Items in [todo.md](todo.md) include historical or deferred work and do not imply production readiness.

## Synchronization

The `main` branch is a clean source snapshot of checkpoint `2f29d386`. This upload does not configure automatic synchronization or deployment between GitHub and Manus; later source updates must be explicitly synced.
