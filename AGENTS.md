# Agent guide — Feedback Board

## Where things live

| Path | What |
|---|---|
| `app/page.tsx` | The board (server component, rendered per request). |
| `app/components/` | Client components: `NewRequestForm`, `VoteControls`, each with a CSS module. |
| `app/globals.css` | Theme variables (colours, radius, system font stack). |
| `app/api/requests/route.ts` | `GET` list, `POST` create. |
| `app/api/requests/[id]/vote/route.ts` | `POST` upvote, `DELETE` remove one vote. |
| `lib/store/types.ts` | `FeatureRequest` type and the `FeedbackStore` interface. |
| `lib/store/memory.ts` | In-memory store (used without `DATABASE_URL` and in all tests). |
| `lib/store/postgres.ts` | Postgres store (`postgres` client) and `SCHEMA_STATEMENTS`. |
| `lib/store/index.ts` | `getStore()` picks the implementation; `setStore()` for tests. |
| `lib/validation.ts` | Input validation and limits, `parseId`. |
| `lib/http.ts` | JSON response helpers used by every route handler. |
| `tests/` | Vitest tests (store, validation, route handlers). |

## Commands

```bash
npm ci
npm test        # vitest run (no watch)
npm run lint    # eslint
npm run build   # next build; needs no DATABASE_URL and no network
```

All three must pass before a change is done.

## Conventions

- All data access goes through `getStore()` and the `FeedbackStore` interface. Never query the
  database from a route or page directly.
- A change to the data model touches, in order: `lib/store/types.ts`, both store
  implementations, validation (if the field is user input), the route handlers, the UI, tests.
- Postgres schema: `SCHEMA_STATEMENTS` in `lib/store/postgres.ts` runs once per server instance
  before the first query. Every statement must be idempotent. To add a column, append an
  `ALTER TABLE feature_requests ADD COLUMN IF NOT EXISTS ...` with a `DEFAULT`, so existing rows
  and existing deployments keep working. Never edit the `CREATE TABLE` statement for a deployed
  column change.
- Route handlers stay thin: parse, validate, call the store, respond. Validation errors return
  400, unknown ids return 404.
- Tests call route handler functions directly with a fresh `MemoryStore` via `setStore()` in
  `beforeEach`. Add a test with every behaviour change.
- No external network at build or run time: no `next/font/google`, no CDN assets. Use the
  system font stack in `app/globals.css`.
- Styling: CSS modules next to the component, theme variables from `app/globals.css`. No
  Tailwind.
- Never commit secrets. `DATABASE_URL` comes from the environment only; `.env.example` stays
  empty.
