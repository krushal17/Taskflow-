# Task Manager

Full-stack authenticated task management application built with React, Node.js, Express, Prisma, and PostgreSQL.

## Architecture

```
client/       React + TypeScript + Vite + Tailwind CSS
server/       Node.js + Express + TypeScript + Prisma
docker/       Docker Compose (server + PostgreSQL)
```

### Frontend
- React 18 with TypeScript
- Redux Toolkit for state management
- React Router v6 for routing
- Tailwind CSS v4 for styling
- React Hook Form + Zod for form validation
- Vite for building

### Backend
- Express.js with TypeScript
- Prisma ORM with PostgreSQL
- JWT authentication (access + refresh tokens)
- Zod input validation
- Rate limiting
- Helmet security headers

## Prerequisites

- Node.js 22+
- PostgreSQL 16+ (or Docker)
- npm 10+

## Quick Start

### 1. Clone and install

```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Set up environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env` with your database credentials and JWT secrets.

### 3. Set up database

```bash
cd server
npx prisma migrate dev --name init
npx prisma db seed
cd ..
```

### 4. Start development

```bash
npm run dev
```

This starts both server (port 4000) and client (port 5173) concurrently.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `4000` |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_ACCESS_SECRET` | JWT signing secret (access token) | Required |
| `JWT_REFRESH_SECRET` | JWT signing secret (refresh token) | Required |
| `JWT_ACCESS_EXPIRES_IN` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `CLIENT_URL` | CORS origin | `http://localhost:5173` |

## Docker

```bash
docker compose up --build
```

## API Endpoints

### Authentication

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |

### Tasks

| Method | Route | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks (paginated, filterable) |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Query Parameters (GET /api/tasks)

| Param | Type | Description |
|---|---|---|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |
| `status` | string | Filter by status (TODO, IN_PROGRESS, DONE) |
| `priority` | string | Filter by priority (LOW, MEDIUM, HIGH) |
| `search` | string | Search title and description |
| `sortBy` | string | Sort field |
| `sortOrder` | string | Sort direction (asc, desc) |

## Running Tests

```bash
cd server && npm test
```

## Project Structure

```
.
├── client/                    # React frontend
│   ├── src/
│   │   ├── app/              # Redux store configuration
│   │   ├── components/       # Shared UI components
│   │   ├── features/         # Feature-based modules
│   │   │   ├── auth/         # Authentication (slice, pages)
│   │   │   ├── tasks/        # Task management (pages, components)
│   │   │   └── ui/           # UI state (dark mode)
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # API client utilities
│   │   ├── types/            # Shared TypeScript types
│   │   └── styles/           # Global styles
│   └── index.html
├── server/                    # Express backend
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   ├── migrations/       # Database migrations
│   │   └── seed.ts           # Seed script
│   ├── src/
│   │   ├── config/           # Environment config
│   │   ├── controllers/      # Request handlers
│   │   ├── middleware/       # Express middleware
│   │   ├── routes/           # Route definitions
│   │   ├── services/         # Business logic
│   │   ├── validators/       # Zod validation schemas
│   │   ├── utils/            # Utilities (JWT, password, etc.)
│   │   └── generated/        # Prisma generated client
│   └── tests/                # Vitest tests
├── docker-compose.yml
└── README.md
```
