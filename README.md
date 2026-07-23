# Task Manager

Full-stack authenticated task management application.

- **Frontend**: React 19, TypeScript, Redux Toolkit, React Router v7, Tailwind CSS v4
- **Backend**: Node.js, Express 5, TypeScript, Prisma ORM
- **Database**: PostgreSQL (via Supabase)

## Project Structure

```
.
├── client/                    # React frontend
│   ├── src/
│   │   ├── app/              # Redux store and hooks
│   │   ├── components/       # Shared UI components (Button, Input, Card, Toast, etc.)
│   │   ├── features/         # Feature modules
│   │   │   ├── auth/         # Auth slice + Login/Register pages
│   │   │   ├── tasks/        # Task CRUD pages + filter components
│   │   │   └── ui/           # UI state slice (dark mode)
│   │   ├── hooks/            # Custom hooks (useDebounce, useInfiniteScroll, etc.)
│   │   ├── lib/              # API client
│   │   ├── types/            # TypeScript types
│   │   └── styles/           # Tailwind CSS entry
│   └── vitest.config.ts
├── server/                    # Express backend
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   └── seed.ts           # Seed script
│   ├── src/
│   │   ├── config/           # Environment variables
│   │   ├── controllers/      # Request handlers
│   │   ├── middleware/       # Auth, validation, error handler, rate limiter
│   │   ├── routes/           # Route definitions
│   │   ├── services/         # Business logic
│   │   ├── validators/       # Zod schemas
│   │   ├── utils/            # JWT, password hashing, errors
│   │   └── generated/        # Prisma client (generated)
│   └── tests/                # Vitest tests
├── api-collection.json       # Postman collection
├── docker-compose.yml        # PostgreSQL + server
└── README.md
```

## Prerequisites

- Node.js 22+
- npm 10+
- A Supabase project (free tier works)

## Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Project Settings → Database → Connection string**
3. Copy the URI connection string (starts with `postgresql://`)
4. You'll use this as your `DATABASE_URL`

## Setup & Run

### 1. Clone and install dependencies

```bash
git clone <repo-url> task-manager
cd task-manager

# Install root dependencies (for concurrently)
npm install

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install

# Return to root
cd ..
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env` with your Supabase credentials:

```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
JWT_ACCESS_SECRET="your-random-64-char-secret"
JWT_REFRESH_SECRET="your-different-random-64-char-secret"
```

> **Important**: Append `?pgbouncer=true&connection_limit=1` to your Supabase URL if using connection pooling.

### 3. Run database migrations

```bash
cd server
npx prisma migrate dev --name init
npx prisma db seed
cd ..
```

This creates all tables and inserts a demo user:
- Email: `demo@example.com`
- Password: `password123`

### 4. Start development servers

```bash
npm run dev
```

This starts:
- **Server** at `http://localhost:4000`
- **Client** at `http://localhost:5173`

## Running Tests

```bash
# Backend tests
cd server && npm test

# Frontend tests
cd client && npm test
```

## Docker

```bash
docker compose up --build
```

> Requires Docker Desktop. The database runs in a local container alongside the server.

## API Reference

### Authentication

All auth endpoints live under `/api/auth`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Login and receive tokens |
| POST | `/api/auth/refresh` | Cookie | Refresh access token |
| POST | `/api/auth/logout` | Yes | Clear refresh token |
| GET | `/api/auth/me` | Yes | Get current user profile |

#### Register

```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123"
}
```

Response `201`:
```json
{
  "user": { "id": "uuid", "email": "john@example.com", "name": "John Doe", "role": "USER" },
  "accessToken": "eyJhbGci..."
}
```

#### Login

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepass123"
}
```

Response `200`: Same format as register.

> A httpOnly `refreshToken` cookie is set on both register and login.

### Tasks

All task endpoints require `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks (paginated, filterable) |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a single task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

#### List Tasks

```
GET /api/tasks?page=1&limit=10&status=TODO&priority=HIGH&search=keyword&sortBy=createdAt&sortOrder=desc
```

| Query Param | Type | Default | Description |
|---|---|---|---|
| `page` | number | 1 | Page number |
| `limit` | number | 10 | Items per page (max 100) |
| `status` | string | — | Filter: `TODO`, `IN_PROGRESS`, `DONE` |
| `priority` | string | — | Filter: `LOW`, `MEDIUM`, `HIGH` |
| `search` | string | — | Search title and description |
| `sortBy` | string | `createdAt` | Sort field |
| `sortOrder` | string | `desc` | `asc` or `desc` |

Response `200`:
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Implement auth",
      "description": "Add JWT auth",
      "status": "TODO",
      "priority": "HIGH",
      "dueDate": "2026-08-01T00:00:00.000Z",
      "userId": "uuid",
      "createdAt": "2026-07-23T12:00:00.000Z",
      "updatedAt": "2026-07-23T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

#### Create Task

```
POST /api/tasks
Content-Type: application/json

{
  "title": "Implement authentication",
  "description": "Add JWT-based auth",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2026-08-01T00:00:00.000Z"
}
```

Response `201`: `{ "task": { ... } }`

#### Update Task

```
PUT /api/tasks/:id
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "priority": "MEDIUM"
}
```

Response `200`: `{ "task": { ... } }`

#### Delete Task

```
DELETE /api/tasks/:id
```

Response `204`: No Content

### Error Format

All errors follow a consistent format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "email": ["Invalid email address"]
    }
  }
}
```

| Status | Code | Description |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Input validation failed |
| 401 | `UNAUTHORIZED` | Missing or invalid token |
| 403 | `FORBIDDEN` | Insufficient permissions |
| 404 | `TASK_NOT_FOUND` | Resource not found |
| 409 | `EMAIL_EXISTS` | Email already registered |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Server error |

## HTTP Status Codes Used

| Code | Usage |
|---|---|
| 200 | GET, PUT success |
| 201 | POST (resource created) |
| 204 | DELETE success |
| 400 | Validation error |
| 401 | Unauthenticated |
| 403 | Forbidden (wrong owner) |
| 404 | Resource not found |
| 409 | Duplicate email |
| 429 | Rate limited |
| 500 | Internal server error |

## Postman Collection

Import `api-collection.json` into Postman or Insomnia. The collection includes:

- Auth flows (register, login, refresh, logout, me)
- Task CRUD (list, create, get, update, delete)
- Search/filter example
- Auto-sets `accessToken` variable from login/register responses

## Features Implemented

### Core (Required)
- JWT authentication with access + refresh tokens
- Protected frontend routes
- Redux Toolkit global state
- Task CRUD with validation
- Debounced search across title and description
- Status and priority filtering
- Pagination with page navigation
- Loading spinners and error states
- Form validation with Zod + React Hook Form

### Bonus
- Dark mode (toggle + OS preference)
- Optimistic updates (delete with rollback)
- Toast notifications
- Infinite scrolling hook
- 4 reusable hooks
- Refresh tokens (httpOnly cookies)
- Role-based authorization (`USER` / `ADMIN`)
- Rate limiting
- Request logging (Morgan)
- Server unit tests (6 passing)
- Client unit tests (2 passing)
- Docker support
- Postman API collection
