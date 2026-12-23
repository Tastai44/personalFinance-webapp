# Personal Finance Web App

[![CI](https://github.com/Tastai44/personalFinance-webapp/actions/workflows/ci.yml/badge.svg)](https://github.com/Tastai44/personalFinance-webapp/actions/workflows/ci.yml)

A responsive web app for tracking accounts, transactions, budgets and spending. It is the front-end for the
[Personal Finance API](https://github.com/Tastai44/personalFinance-api).

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Testing](#testing)
- [Deployment](#deployment)

## Features

- **Dashboard:** net worth, this month's totals, budgets to watch and recent transactions.
- **Accounts:** add, edit, archive and delete accounts such as cash, savings and credit cards.
- **Transactions:** record income, expenses and transfers; search, filter and sort them.
- **Budgets:** set monthly limits per category, follow progress and copy last month's budgets.
- **Reports:** income against expenses over time, and spending by category.
- **Categories and profile:** customise categories, update your details and change your password.
- **Multiple currencies:** totals are shown per currency and never mixed.

## Tech stack

| Purpose             | Technology                                   |
| ------------------- | -------------------------------------------- |
| UI                  | React 19, TypeScript                         |
| Build tool          | Vite                                         |
| Routing             | React Router                                 |
| Server data         | TanStack Query, openapi-fetch                |
| Forms, validation   | React Hook Form, Zod                         |
| Styling             | Tailwind CSS, Radix UI, Lucide icons         |
| Testing             | Vitest, Testing Library, Mock Service Worker |
| Linting, formatting | Oxlint, Prettier                             |

## Getting started

### Prerequisites

- Node.js 22.22 or later (CI uses 24)
- The [Personal Finance API](https://github.com/Tastai44/personalFinance-api#getting-started) running at
  `https://localhost:7180`

### Installation

```bash
git clone https://github.com/Tastai44/personalFinance-webapp.git
cd personalFinance-webapp
npm install
npm run dev
```

Open http://localhost:5173 and register an account.

The dev server forwards `/api` to the API, so the browser sees one site and the login cookie works as it does
in production.

## Configuration

The defaults work for local development. To change them, copy `.env.example` to `.env.local`.

| Variable            | Default                  | Description                                                                                      |
| ------------------- | ------------------------ | ------------------------------------------------------------------------------------------------ |
| `API_PROXY_TARGET`  | `https://localhost:7180` | Where the dev and preview servers forward API calls. Never sent to the browser.                  |
| `VITE_API_BASE_URL` | empty                    | API address built into the app. Leave empty when the app and API share an origin or use a proxy. |

`VITE_` variables end up in the public JavaScript files, so never put secrets in them.

## Available scripts

| Command                | Description                                                        |
| ---------------------- | ------------------------------------------------------------------ |
| `npm run dev`          | Start the dev server with hot reload                               |
| `npm run build`        | Type-check, then build for production into `dist/`                 |
| `npm run preview`      | Serve the production build at http://localhost:4173                |
| `npm test`             | Run all tests once                                                 |
| `npm run test:watch`   | Run tests again as files change                                    |
| `npm run lint`         | Check the code with Oxlint                                         |
| `npm run typecheck`    | Check types                                                        |
| `npm run format`       | Format all files with Prettier                                     |
| `npm run format:check` | Check formatting without changing files                            |
| `npm run gen:api`      | Regenerate API types from `docs/openapi.v1.json`                   |
| `npm run gen:api:live` | Download that document from the running API, then regenerate types |

## Project structure

```text
.
├── .github/workflows/     CI: lint, format check, type check, tests and build
├── docs/                  OpenAPI document the API types are generated from
├── public/                Static files
├── scripts/               Development scripts
└── src/
    ├── app/               Providers, query client and routes
    ├── components/
    │   ├── feedback/      Loading, empty and error states
    │   ├── layout/        App shell and navigation
    │   └── ui/            Shared buttons, inputs, dialogs and the like
    ├── config/            App name and environment settings
    ├── features/          One folder per area, described below
    ├── lib/               Currency, date and styling helpers
    ├── pages/             Pages that belong to no feature
    ├── services/api/      Typed API client, session handling and errors
    └── test/              Test setup and fake API server
```

The features are `accounts`, `auth`, `budgets`, `categories`, `dashboard`, `profile`, `reports` and
`transactions`. Each uses the parts of this layout it needs:

```text
features/<name>/
├── api/                   Queries and mutations
├── components/            Components used only by this feature
├── pages/                 Pages opened by a route
├── schemas.ts             Form validation
└── <name>.test.tsx        Tests
```

Import from `src` with the `@/` alias, for example `@/components/ui/button`.

## Architecture

### API client

All API calls go through `src/services/api/client.ts`. Its types are generated from the API's OpenAPI document,
so a mismatch with the API is a compile error. After an API change:

1. Start the API and run `npm run gen:api:live`.
2. Fix any errors reported by `npm run typecheck`.
3. Commit `docs/openapi.v1.json` and `src/services/api/schema.d.ts` together.

### Server data

TanStack Query caches server data. Saving a change refreshes all of it, because the data is linked: a new
transaction also changes balances, budgets and reports.

### Authentication

- The short-lived access token is kept in memory only, never in browser storage.
- The refresh token is an `HttpOnly` cookie that page scripts cannot read.
- The app gets a new access token on start-up and whenever a request returns 401.
- Refreshes never overlap, even across tabs. The API treats an already exchanged refresh token as stolen and
  ends every session.

### Routing and layout

Most pages are downloaded when first opened; see `src/app/routes.tsx`. Navigation is a sidebar on wide screens
and a bottom bar on phones.

## Testing

```bash
npm test
```

Tests run in jsdom against a fake API, so the real API is not needed. CI runs linting, the format check, the type
check, tests and a build on every push and pull request.

## Deployment

`npm run build` creates static files in `dist/` that any static host can serve.

1. Host the app and API on the same site, such as `app.example.com` and `api.example.com`. The login cookie is
   `SameSite=Strict`, so browsers do not send it between unrelated domains.
2. Set `VITE_API_BASE_URL` to the API's address when building, for example `https://api.example.com`.
3. Add the app's origin to the API's `Cors__AllowedOrigins__0` setting.
4. Serve `index.html` for every unknown path, so that links to pages inside the app work.

For the API, see its [deployment guide](https://github.com/Tastai44/personalFinance-api/blob/main/docs/DEPLOYMENT.md).
