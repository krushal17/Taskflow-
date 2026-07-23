# Task Manager

Express 4 + React 19 + Prisma + PostgreSQL (Supabase). JWT auth with refresh rotation, Kanban, full-text search, recurring tasks, analytics.

## Prerequisites

- Node.js 22+
- A Supabase project (free tier works)
- `psql` or a Supabase SQL editor to run migrations

## Setup

```bash
# Install all three package.json files
npm install
cd server && npm install && cd ../client && npm install && cd ..

# Configure environment
cp server/.env.example server/.env
# Edit server/.env:
#   - Set DATABASE_URL to your Supabase connection string
#   - Generate two JWT secrets (crypto.randomBytes(48).toString('hex'))
#   - Leave everything else as-is for local dev

# Run migrations and seed a demo user
cd server
npx prisma migrate dev --name init
npx prisma db seed
cd ..

# Start both server (port 4000) and client (port 5173)
npm run dev
```

Demo login: `demo@example.com` / `password123`

## Why three node_modules?

No monorepo tooling. Three independent package.json files, each with their own dependencies. The root one only has `concurrently` to run server + client in one terminal. Works fine at this scale. For a team project, switch to pnpm workspaces or Turborepo — you'll save disk space and get faster installs.

## Environment variables

Only `DATABASE_URL`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` are strictly required. Everything else has a safe default. The `.env.example` file explains each field.

**Do not commit `.env`.** It's in `.gitignore` at both root and server level. Only `.env.example` is tracked.

## Running with Docker

```bash
docker compose up --build
```

This starts PostgreSQL + the server. Client still needs `npm run dev` from the host (Vite dev server doesn't run inside the container).

## Tests

```bash
cd server && npm test    # 6 tests — JWT utils + password hashing
cd client && npm test    # 2 tests — useDebounce hook
```

## What's in it

### Server

```
server/
  prisma/              Schema, migrations, seed script
  src/
    config/env.ts      Runtime env validation (Zod). Throws on startup if secrets are missing or too short.
    middleware/        authenticate (JWT verify), authorize (role check), validate (Zod), rateLimiter (in-memory), errorHandler (masks internals in production)
    controllers/       Thin layer: parse request, call service, send response. No business logic.
    services/          Prisma queries, business rules, activity log side-effects.
    validators/        Zod schemas for every endpoint. Title max 100 chars, description max 500, comment max 2000, tag name max 50, hex color regex, UUID format for IDs.
    utils/             JWT sign/verify, bcrypt hash/compare (12 rounds), AppError class.
    lib/prisma.ts      Single PrismaClient instance.
```

Every POST/PUT endpoint has a Zod schema in front of it. Plain JSON body or query params won't pass validation — you get a structured error response with field-level details.

### Auth flow

1. `POST /auth/register` or `/login` → returns `{ user, accessToken }` + sets `refreshToken` as httpOnly, Secure, SameSite=Strict cookie (7 day TTL).
2. Client stores `accessToken` in a module variable (not localStorage — no XSS exfiltration). Sends it as `Authorization: Bearer <token>`.
3. On 401 or page refresh, `POST /auth/refresh` reads the cookie, validates the refresh token, checks `tokenVersion` against the DB (in case user logged out elsewhere), and returns a new access token + rotated refresh cookie.
4. `POST /auth/logout` increments `tokenVersion` on the user row. All existing refresh tokens for that user become invalid immediately.

### Client

```
client/src/
  app/                 Redux store with auth + ui slices
  components/          28 shared components (Button, Card, Modal, Toast, KanbanBoard, CommandPalette, InlineEdit, etc.)
  features/            auth (login/register pages), tasks (list/detail/form pages), analytics (dashboard)
  hooks/               useDebounce, useKeyboardShortcuts, useSavedFilters
  lib/                 API client (fetch wrapper with automatic Bearer token injection), per-resource API modules
  styles/index.css     Tailwind CSS 4, custom animations, scrollbar, focus-visible ring
```

### API reference

All endpoints live under `/api/`. All require `Authorization: Bearer <token>` unless noted. Error responses follow `{ error: { code, string, message, string, details?, Record<string, string[]> } }`.

**Auth**
| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/auth/register` | None | `{ name, email, password }` |
| POST | `/auth/login` | None | `{ email, password }` |
| POST | `/auth/refresh` | Cookie | None |
| POST | `/auth/logout` | Bearer | None |
| GET | `/auth/me` | Bearer | None |

**Tasks**
| Method | Path | Notes |
|---|---|---|
| GET | `/tasks` | Query: `page`, `limit`, `status`, `priority`, `search`, `sortBy`, `sortOrder` |
| POST | `/tasks` | `{ title, description?, status?, priority?, dueDate?, recurring? }` |
| GET | `/tasks/:id` | — |
| PUT | `/tasks/:id` | Partial update |
| DELETE | `/tasks/:id` | Returns 204 |
| POST | `/tasks/batch/status` | `{ ids: string[], status?: string }` |
| POST | `/tasks/batch/delete` | `{ ids: string[] }` |
| PUT | `/tasks/reorder` | `{ orders: { id, sortOrder }[] }` |
| POST | `/tasks/:id/recurring` | Creates next occurrence |

**Secondary resources**
| Method | Path | Notes |
|---|---|---|
| GET/POST/DELETE | `/tags` | Color = hex string |
| GET/POST/DELETE | `/comments/:taskId` | Content max 2000 chars |
| GET/POST/DELETE | `/dependencies/:taskId` | taskId + dependsOnId must be UUIDs |
| GET | `/activities/:taskId` | Last 50, newest first |
| GET | `/analytics/overview` | Stats + daily trend |
| GET | `/analytics/upcoming-due` | Tasks due within 7 days |

## Relevant design decisions

**Search uses Postgres full-text search**, not `ILIKE`. A GIN index on `to_tsvector('english', title || ' ' || description)` makes it fast, and `ts_rank` sorts by relevance. Filters (status, priority) are combined via `Prisma.join` — they're not separate `AND` clauses that could produce syntax errors (that was bug, now fixed).

**Activity log is cascade-deleted with its task.** The `task.deleted` activity is logged before the delete runs, so there's no foreign-key violation. But it gets cleaned up by the cascade. If you need audit trails that survive deletion, remove `onDelete: Cascade` from the `Activity` model's FK and make `taskId` optional.

**Rate limiter is in-memory.** A `Map<string, {count, resetAt}>` with no eviction. Fine for single-process dev. For production behind a load balancer, swap to `express-rate-limit` with `rate-limit-redis`.

**No CSRF tokens.** The refresh cookie uses `SameSite=Strict`, which blocks cross-site sends in all modern browsers. State-changing endpoints require the access token in the `Authorization` header (not a cookie), so they're not vulnerable to CSRF anyway.

**HTTPS is handled by the reverse proxy.** The `trust proxy` setting lets Express know the proxy forwarded the request, which makes `Secure` cookies work correctly. If you deploy without a proxy, set `NODE_ENV=development` or modify the cookie config.

## Known issues

- Three node_modules ≈ 500 MB disk. Not a problem until you have 10 microservices.
- The Kanban board uses native HTML5 drag-and-drop. Works on desktop. Mobile drag is not implemented.
- No WebSocket — the Kanban board and task list don't auto-update when another user makes changes. Reload to see updates.
- CommentSection fetches all comments on mount and never refetches. New comments from other users won't appear until page reload.
