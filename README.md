# Feedback Board

A small demo app where people post feature requests (a title and an optional description) and
vote on them. The board lists requests with the most votes first; each request has an upvote
button and a "remove my vote" button.

Built with Next.js (App Router, TypeScript), plain CSS modules, Vitest and ESLint.
Data lives in Postgres when `DATABASE_URL` is set, and in memory otherwise.

## Run locally

Requires Node 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000
```

Without `DATABASE_URL` the app uses an in-memory store with three sample requests. Data resets
when the server restarts.

To use Postgres locally, copy `.env.example` to `.env.local` and set
`DATABASE_URL=postgres://user:password@host:5432/dbname`.

## Checks

```bash
npm test           # Vitest, single run
npm run lint       # ESLint
npm run build      # production build (no database or network needed)
npm start          # serve the production build
```

## Deploy on Vercel with Neon

1. Import the Git repository into Vercel (framework preset: Next.js, no extra settings).
2. In the Vercel project, open the **Storage** tab, create a **Neon** Postgres database and
   connect it to the project (Production and Preview environments).
3. Vercel adds the connection string as the environment variable **`DATABASE_URL`**. Redeploy.

The table is created automatically on the first request (`CREATE TABLE IF NOT EXISTS`), so
there is no migration step. If `DATABASE_URL` is missing, the deployment still works but falls
back to the in-memory store (data is per server instance and is lost on restart).

## API

| Method | Path | Body | Result |
|---|---|---|---|
| GET | `/api/requests` | | all requests, most votes first |
| POST | `/api/requests` | `{ "title": string, "description"?: string }` | 201 with the new request; 400 if invalid |
| POST | `/api/requests/:id/vote` | | add one vote; 404 if not found |
| DELETE | `/api/requests/:id/vote` | | remove one vote; 404 if not found |

Validation: title is trimmed and must be 3–120 characters; description is optional, trimmed,
at most 1000 characters.
