# Personal Finance — web app

The browser front-end for the [Personal Finance API](https://github.com/Tastai44/personalFinance-api):
accounts, transactions, budgets and reports. React, TypeScript and Vite.

## Run it

You need Node 22+ and the API running locally (see the API's README; it listens on https://localhost:7180).

```bash
npm install
npm run dev          # http://localhost:5173
```

The dev server forwards `/api` to the API, so the browser sees one site. To point it elsewhere, copy
`.env.example` to `.env.local` and change `API_PROXY_TARGET`.

## Scripts

| Script                                                  | Does                                                             |
| ------------------------------------------------------- | ---------------------------------------------------------------- |
| `npm run dev`                                           | Dev server with hot reload                                       |
| `npm test`                                              | Unit and component tests (Vitest, with a fake API from MSW)      |
| `npm run lint` · `npm run typecheck` · `npm run format` | Code checks                                                      |
| `npm run build`                                         | Production build into `dist/`                                    |
| `npm run gen:api`                                       | Regenerates API types from `docs/openapi.v1.json`                |
| `npm run gen:api:live`                                  | Downloads that file from the running API first, then regenerates |

Run `npm run gen:api:live` after any API change, and commit both files: TypeScript then points out every
place the front-end has to follow.

## How it fits together

- **Feature folders:** `src/features/<area>` holds an area's pages, API calls and form schemas.
  Shared pieces live in `src/components` (`ui/` for buttons, inputs and the like).
- **Pages load on demand:** `src/app/routes.tsx` imports each page when it is first opened.
- **API calls** go through `src/services/api/client.ts`, a typed client built from the API's OpenAPI
  document. Server data is cached with TanStack Query.
- **Login:** the access token is kept in memory only. The refresh token is an httpOnly cookie the
  page cannot read; on start-up and whenever a request gets 401, the app trades it for a new access
  token. Refreshes never overlap, not even across tabs, because the API treats a reused refresh token
  as theft and ends every session.
- **Layout:** a sidebar on wide screens, a bottom bar on phones.

## Deploying

The app builds to static files. Serve them from a subdomain of the same domain as the API
(for example `app.example.com` and `api.example.com`): the login cookie is `SameSite=Strict`.
Set `VITE_API_BASE_URL` to the API's address at build time, add the app's origin to the API's
`Cors__AllowedOrigins__0`, and route every unknown path to `index.html`.
