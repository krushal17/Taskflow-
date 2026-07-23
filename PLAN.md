# Project Plan — Full-Stack Authenticated Web Application

---

## PHASE 1: Requirement Analysis

### Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR1 | User registration with email/password | P0 |
| FR2 | User login with JWT issuance | P0 |
| FR3 | Protected routes (frontend + backend) | P0 |
| FR4 | Global state management via Redux | P0 |
| FR5 | CRUD operations on one primary entity | P0 |
| FR6 | Search or filtering on the entity | P0 |
| FR7 | Pagination or lazy loading | P0 |
| FR8 | Loading states during async operations | P0 |
| FR9 | Error states for failed operations | P0 |
| FR10 | Form validation (login, register, CRUD forms) | P0 |
| FR11 | JWT authorization middleware (backend) | P0 |
| FR12 | Proper HTTP status codes | P0 |

### Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR1 | Clean, logical folder structure |
| NFR2 | Component reusability |
| NFR3 | Well-designed Redux state |
| NFR4 | Clean API integration layer |
| NFR5 | Proper routing strategy |
| NFR6 | Performance optimization |
| NFR7 | Code readability |
| NFR8 | Robust error handling |
| NFR9 | Security best practices (OWASP) |
| NFR10 | Consistent API design |

### Bonus Features (to implement after core)

| ID | Feature |
|---|---|
| B1 | Unit testing |
| B2 | Dark mode |
| B3 | Optimistic updates |
| B4 | Infinite scrolling |
| B5 | Reusable hooks |
| B6 | Refresh tokens |
| B7 | Role-based authorization |
| B8 | Rate limiting |
| B9 | Request logging |
| B10 | Docker support |

### Tech Stack Decision

| Layer | Technology | Rationale |
|---|---|---|
| Frontend Framework | React 18 + TypeScript | Required by spec |
| State Management | Redux Toolkit (RTK) + RTK Query | RTK Query handles caching, loading states, optimistic updates |
| Routing | React Router v6 | Standard for React SPAs |
| Styling | Tailwind CSS + clsx | Utility-first, fast iteration, dark mode via class strategy |
| Form Validation | React Hook Form + Zod | Performant, schema-based validation |
| Backend Runtime | Node.js + TypeScript | Required by spec |
| Web Framework | Express.js | Industry standard, minimal, well-understood |
| Database ORM | Prisma | Type-safe, great migration tooling |
| Database | PostgreSQL | Production-grade, relational, well-supported |
| API Communication | REST (JSON) | Required by spec (REST API) |
| Auth Strategy | JWT (access + refresh tokens) | Stateless, industry standard |
| Password Hashing | bcrypt | Standard for Node.js |
| Input Validation | Zod (shared with frontend) | Single source of truth for schemas |
| Testing | Vitest (frontend) + Vitest (backend) | Fast, compatible with TypeScript |
| Containerization | Docker + docker-compose | Bonus requirement |

### Primary Entity Decision

**Entity: Task** — a task management application.

Fields:
- id (UUID)
- title (string, required)
- description (text, optional)
- status (enum: TODO, IN_PROGRESS, DONE)
- priority (enum: LOW, MEDIUM, HIGH)
- dueDate (datetime, optional)
- createdAt (datetime)
- updatedAt (datetime)
- userId (foreign key)

This entity supports natural search (title, description), filtering (status, priority), and pagination.

### Deliverables

- Source code (monorepo: `client/` + `server/`)
- README with architecture overview and setup
- `.env.example` files
- Prisma schema / migration
- Postman/Insomnia API collection

---

## PHASE 2: Software Architecture

### Overall Architecture

```
┌─────────────────────────────────────────────────┐
│                   Client (React)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │  Pages   │  │Components│  │  Custom Hooks │  │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
│       │              │               │          │
│  ┌────┴──────────────┴───────────────┴───────┐  │
│  │           Redux Store (RTK)               │  │
│  │  ┌──────────┐  ┌──────────┐  ┌────────┐  │  │
│  │  │ Auth Slice│  │Task Slice│  │RTK Query│  │  │
│  │  └──────────┘  └──────────┘  └────────┘  │  │
│  └────────────────────────────────────────────┘  │
│                        │                         │
│                   API Layer                      │
│              (RTK Query / fetch)                 │
└───────────────────────┬─────────────────────────┘
                        │ HTTP (JSON)
┌───────────────────────┴─────────────────────────┐
│                   Server (Express)               │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Middleware│  │  Routes  │  │  Controllers  │  │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘  │
│       │              │               │          │
│  ┌────┴──────────────┴───────────────┴───────┐  │
│  │              Service Layer                │  │
│  └────────────────────┬──────────────────────┘  │
│                       │                         │
│  ┌────────────────────┴──────────────────────┐  │
│  │               Prisma ORM                  │  │
│  └────────────────────┬──────────────────────┘  │
│                       │                         │
│  ┌────────────────────┴──────────────────────┐  │
│  │              PostgreSQL                   │  │
│  └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### Architecture Decisions & Rationale

| Decision | Rationale |
|---|---|
| **Monorepo** (client/ + server/) | Single repository for assessment submission. Simple, no monorepo tool overhead. |
| **RTK Query** for API layer | Eliminates manual loading/error state management. Automatic caching, refetching, and optimistic updates. |
| **Service Layer** (backend) | Separates business logic from controllers. Thin controllers, testable services. |
| **Prisma ORM** | Type-safe database access. Auto-generated migrations. Excellent DX. |
| **Zod on both sides** | Share validation schemas between frontend and backend (via a shared package or duplication with consistency). |
| **Access + Refresh tokens** | Access token (15min) + refresh token (7d) for security. Refresh token stored in httpOnly cookie. |
| **Tailwind CSS** | Rapid UI development. Dark mode via `class` strategy. No runtime CSS-in-JS overhead. |
| **UUID over auto-increment** | Security (no guessable IDs). Better for distributed systems. |

### Frontend Architecture

```
src/
├── app/                  # Redux store configuration
│   ├── store.ts
│   ├── hooks.ts          # Typed useAppDispatch, useAppSelector
│   └── rootReducer.ts
├── features/             # Feature-based modules
│   ├── auth/
│   │   ├── authSlice.ts
│   │   ├── authApi.ts
│   │   ├── components/
│   │   └── pages/
│   ├── tasks/
│   │   ├── taskSlice.ts
│   │   ├── taskApi.ts
│   │   ├── components/
│   │   └── pages/
│   └── ui/               # Shared UI components
├── components/           # Shared components (layout, etc.)
├── hooks/                # Reusable custom hooks
├── lib/                  # Utilities, axios instance
├── types/                # Shared TypeScript types
├── routes/               # Route definitions
└── styles/               # Global styles
```

**Why feature-based?**
- Co-locates related code (slice, API, components, pages)
- Scales well as features grow
- Clear ownership boundaries

### Backend Architecture

```
server/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── config/           # Environment variables, constants
│   ├── middleware/        # Auth, validation, error handler, rate limit
│   ├── routes/           # Route definitions
│   ├── controllers/      # Request handlers (thin)
│   ├── services/         # Business logic (thick)
│   ├── validators/       # Zod schemas / validation
│   ├── types/            # TypeScript types
│   ├── utils/            # Helpers (jwt, password, etc.)
│   └── app.ts            # Express app setup
├── tests/
├── index.ts              # Entry point
├── Dockerfile
└── .env.example
```

### Redux State Design

```typescript
{
  auth: {
    user: User | null,
    accessToken: string | null,
    isAuthenticated: boolean,
    isLoading: boolean,
    error: string | null,
  },
  tasks: {
    items: Task[],
    selectedTask: Task | null,
    pagination: { page, limit, total, totalPages },
    filters: { status?, priority?, search? },
    isLoading: boolean,
    error: string | null,
  },
  // RTK Query cache (automatic)
  api: { /* RTK Query internal cache */ }
}
```

**Strategy**: Use RTK Query for all async (API calls) and traditional slices for synchronous state (auth status, UI state). This avoids redundant loading/error state management.

### Authentication Flow

```
Registration:
  Client → POST /api/auth/register → Server hashes password → Stores user → Returns { user, accessToken, refreshToken }

Login:
  Client → POST /api/auth/login → Server verifies password → Generates tokens → Returns { user, accessToken, refreshToken }

Token Refresh:
  Client → POST /api/auth/refresh → Server verifies refresh token → Issues new access token

Logout:
  Client → POST /api/auth/logout → Server invalidates refresh token → Client clears state
```

- Access token: stored in memory (Redux). Sent via `Authorization: Bearer <token>`.
- Refresh token: stored in httpOnly cookie (secure, sameSite=strict).
- On 401, RTK Query interceptor automatically attempts token refresh.

### Error Handling Strategy

**Backend:**
- Global error handling middleware
- Custom `AppError` class with status code, message, and code
- Async handler wrapper for controllers
- Validation errors return 400 with field-level details
- Unhandled errors return 500 with generic message (log full error)

**Frontend:**
- RTK Query handles loading/error states automatically
- Error boundary at app level
- Form validation errors shown inline
- Toast/snackbar for API errors (optional)
- Retry logic via RTK Query

### Security Strategy

- Password hashing with bcrypt (cost factor 12)
- JWT with RS256 or HS256 (HS256 sufficient for single-service)
- Access token expiry: 15 minutes
- Refresh token expiry: 7 days
- httpOnly cookies for refresh tokens
- Helmet middleware for HTTP headers
- CORS configured for specific origin
- Rate limiting on auth endpoints
- Input validation on all inputs (Zod)
- Prisma parameterized queries (no SQL injection)
- UUID instead of auto-increment IDs
- No sensitive data in error messages (production)

---

## PHASE 3: Database Design

### Entity-Relationship Diagram

```
┌──────────────────┐       ┌──────────────────┐
│      User        │       │      Task        │
├──────────────────┤       ├──────────────────┤
│ id (UUID) •••••••│──1:N──│ id (UUID)        │
│ email (unique)   │       │ title            │
│ password (hash)  │       │ description?     │
│ name             │       │ status (enum)    │
│ role (enum)      │       │ priority (enum)  │
│ createdAt        │       │ dueDate?         │
│ updatedAt        │       │ userId (FK) •••••│
└──────────────────┘       │ createdAt        │
                           │ updatedAt        │
                           └──────────────────┘
```

### Prisma Schema Plan

```prisma
enum Role {
  USER
  ADMIN
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  DONE
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
}

model User {
  id           String   @id @default(uuid())
  email        String   @unique
  password     String
  name         String
  role         Role     @default(USER)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  tasks        Task[]
}

model Task {
  id          String       @id @default(uuid())
  title       String
  description String?
  status      TaskStatus   @default(TODO)
  priority    TaskPriority @default(MEDIUM)
  dueDate     DateTime?
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  userId      String
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### Indexes

| Table | Index | Rationale |
|---|---|---|
| User | email (unique) | Login lookup |
| Task | userId | Filter tasks by user |
| Task | userId + status | Filtering |
| Task | userId + priority | Filtering |
| Task | userId + createdAt | Pagination (cursor-based fallback) |

### Migration Plan

1. Create `User` table
2. Create `TaskStatus` enum
3. Create `TaskPriority` enum
4. Create `Role` enum
5. Create `Task` table with foreign key
6. Add indexes

---

## PHASE 4: REST API Design

### Authentication Endpoints

| Method | Route | Auth | Description | Body | Success | Errors |
|---|---|---|---|---|---|---|
| POST | /api/auth/register | No | Register user | `{ email, password, name }` | 201 `{ user, accessToken }` | 400 validation, 409 email exists |
| POST | /api/auth/login | No | Login | `{ email, password }` | 200 `{ user, accessToken }` | 400 validation, 401 invalid credentials |
| POST | /api/auth/refresh | Cookie | Refresh access token | — | 200 `{ accessToken }` | 401 invalid/expired refresh token |
| POST | /api/auth/logout | Yes | Logout | — | 204 No Content | 401 unauthorized |
| GET | /api/auth/me | Yes | Get current user | — | 200 `{ user }` | 401 unauthorized |

### Task Endpoints

| Method | Route | Auth | Description | Query/Body | Success | Errors |
|---|---|---|---|---|---|---|
| GET | /api/tasks | Yes | List user's tasks | `?page=1&limit=10&status=TODO&priority=HIGH&search=term&sortBy=createdAt&sortOrder=desc` | 200 `{ data: Task[], pagination: { page, limit, total, totalPages } }` | 401, 400 |
| POST | /api/tasks | Yes | Create task | `{ title, description?, status?, priority?, dueDate? }` | 201 `{ task }` | 400 validation |
| GET | /api/tasks/:id | Yes | Get single task | — | 200 `{ task }` | 401, 403, 404 |
| PUT | /api/tasks/:id | Yes | Update task | `{ title?, description?, status?, priority?, dueDate? }` | 200 `{ task }` | 400, 401, 403, 404 |
| DELETE | /api/tasks/:id | Yes | Delete task | — | 204 No Content | 401, 403, 404 |

### Pagination Strategy

- Query params: `page` (default 1), `limit` (default 10, max 100)
- Response includes: `{ data: [...], pagination: { page, limit, total, totalPages, hasNext, hasPrev } }`
- Offset-based pagination (simpler for this scope; cursor-based if dataset grows)

### Search Strategy

- `search` query param searches across `title` (contains, case-insensitive) and `description` (contains, case-insensitive)
- Implemented via Prisma `where: { OR: [ { title: { contains, mode: 'insensitive' } }, { description: { contains, mode: 'insensitive' } } ] }`

### Filtering Strategy

- `status` filter: exact match on TaskStatus enum
- `priority` filter: exact match on TaskPriority enum
- Filters are combined with AND + search

### Standard Response Format

```typescript
// Success (single)
{ data: T }

// Success (list)
{ data: T[], pagination: PaginationMeta }

// Error
{ error: { code: string, message: string, details?: any } }
```

### HTTP Status Codes Used

| Code | Usage |
|---|---|
| 200 | Success (GET, PUT) |
| 201 | Created (POST) |
| 204 | No Content (DELETE) |
| 400 | Bad Request (validation) |
| 401 | Unauthorized (no token, expired) |
| 403 | Forbidden (not owner) |
| 404 | Not Found |
| 409 | Conflict (duplicate email) |
| 429 | Too Many Requests (rate limited) |
| 500 | Internal Server Error |

---

## PHASE 5: Frontend Planning

### Pages

| Route | Page | Auth | Description |
|---|---|---|---|
| /login | LoginPage | No | Login form with validation |
| /register | RegisterPage | No | Registration form with validation |
| /tasks | TaskListPage | Yes | Task list with search, filter, pagination |
| /tasks/new | TaskCreatePage | Yes | Create task form with validation |
| /tasks/:id | TaskDetailPage | Yes | View single task |
| /tasks/:id/edit | TaskEditPage | Yes | Edit task form with validation |

### Layouts

- **AuthLayout**: Centered card layout for login/register
- **AppLayout**: Sidebar/topbar + main content area for authenticated pages

### Component Tree

```
App
├── AuthLayout
│   ├── LoginPage
│   │   └── LoginForm (email, password)
│   └── RegisterPage
│       └── RegisterForm (name, email, password, confirmPassword)
└── AppLayout (protected)
    ├── Sidebar / Topbar
    │   ├── UserMenu
    │   └── DarkModeToggle
    ├── TaskListPage
    │   ├── SearchBar
    │   ├── FilterBar (status, priority dropdowns)
    │   ├── TaskTable / TaskCard
    │   │   ├── TaskRow (title, status, priority, dueDate)
    │   │   └── StatusBadge, PriorityBadge
    │   ├── Pagination
    │   └── EmptyState
    ├── TaskCreatePage
    │   └── TaskForm (title, description, status, priority, dueDate)
    ├── TaskDetailPage
    │   ├── TaskView
    │   └── ActionButtons (edit, delete)
    └── TaskEditPage
        └── TaskForm (reused, pre-populated)
```

### Reusable Components

| Component | Props | Description |
|---|---|---|
| Button | `variant`, `size`, `loading`, `disabled`, `children` | Styled button with loading state |
| Input | `label`, `error`, `...inputProps` | Form input with label and error |
| Select | `label`, `options`, `error`, `...selectProps` | Form select |
| Textarea | `label`, `error`, `...textareaProps` | Form textarea |
| StatusBadge | `status` | Colored badge for task status |
| PriorityBadge | `priority` | Colored badge for task priority |
| SearchBar | `value`, `onChange`, `placeholder` | Search input with debounce |
| Pagination | `page`, `totalPages`, `onPageChange` | Page navigation |
| EmptyState | `title`, `description`, `action?` | Empty state display |
| ErrorState | `message`, `onRetry?` | Error display with retry |
| LoadingSpinner | `size` | Loading indicator |
| Card | `children`, `className` | Content card wrapper |
| Modal | `isOpen`, `onClose`, `title`, `children` | Confirmation dialogs |
| ProtectedRoute | `children` | Route guard wrapper |

### Custom Hooks (Bonus B5)

| Hook | Description |
|---|---|
| `useDebounce(value, delay)` | Debounce a value (for search) |
| `useLocalStorage(key, initial)` | Persist state to localStorage |
| `useMediaQuery(query)` | Responsive media query |
| `usePagination(totalPages)` | Pagination logic |
| `useConfirm()` | Confirmation dialog hook |

### Redux Slices

```
features/
├── auth/
│   ├── authSlice.ts      # user, accessToken, isAuthenticated, isLoading
│   └── authApi.ts        # RTK Query: login, register, refresh, logout, getMe
├── tasks/
│   ├── taskSlice.ts      # filters, selectedTask, pagination state (sync)
│   └── taskApi.ts        # RTK Query: getTasks, createTask, updateTask, deleteTask
└── ui/
    └── uiSlice.ts        # darkMode, sidebarOpen (global UI state)
```

### Protected Routes Implementation

```typescript
<Routes>
  <Route path="/login" element={<LoginPage />} />
  <Route path="/register" element={<RegisterPage />} />
  <Route element={<ProtectedRoute />}>
    <Route element={<AppLayout />}>
      <Route path="/tasks" element={<TaskListPage />} />
      <Route path="/tasks/new" element={<TaskCreatePage />} />
      <Route path="/tasks/:id" element={<TaskDetailPage />} />
      <Route path="/tasks/:id/edit" element={<TaskEditPage />} />
    </Route>
  </Route>
  <Route path="*" element={<Navigate to="/tasks" />} />
</Routes>
```

`ProtectedRoute` checks `isAuthenticated` from Redux. If not authenticated, redirects to `/login`.

### Form Validation (Zod + React Hook Form)

```typescript
// Shared validation schemas
const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Min 6 characters'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Min 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Min 6 characters'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().optional(),
  status: z.nativeEnum(TaskStatus).optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  dueDate: z.string().optional(), // ISO string
});
```

### Loading & Error States

| State | Implementation |
|---|---|
| Loading (page) | Skeleton components or full-page spinner |
| Loading (action) | Button loading spinner, disabled state |
| Error (API) | ErrorState component with retry button |
| Error (validation) | Inline error messages under each field |
| Error (auth) | Toast notification or inline banner |
| Empty | EmptyState component with CTA |
| Optimistic | RTK Query `optimisticUpdate` + `rollbackOnError` |

---

## PHASE 6: Implementation Roadmap

### Milestone 1: Project Initialization
- Initialize monorepo structure
- Create `client/` with Vite + React + TypeScript
- Create `server/` with Express + TypeScript
- Configure TypeScript, ESLint, Prettier
- **Commit**: `chore: initialize monorepo structure`

### Milestone 2: Database Setup
- Configure Prisma with PostgreSQL
- Write schema (User, Task, enums)
- Create initial migration
- Seed script
- **Commit**: `feat: add prisma schema and initial migration`

### Milestone 3: Backend Authentication
- Express server setup with middleware (helmet, cors, cookie-parser)
- Utility functions (password hashing, JWT signing/verification)
- User registration service + controller + route
- User login service + controller + route
- JWT authentication middleware
- Token refresh endpoint
- Auth route tests
- **Commit**: `feat: implement authentication flow`

### Milestone 4: Backend CRUD + Search + Pagination
- Task CRUD service + controller + routes
- Search/filter query builder
- Pagination middleware/logic
- Validation middleware for all endpoints
- Global error handler
- **Commit**: `feat: implement tasks CRUD with search and pagination`

### Milestone 5: Frontend Foundation
- Vite React project with Tailwind CSS
- Redux store setup
- Custom hooks
- UI components (Button, Input, Select, Badge, etc.)
- Routing setup
- Auth pages (Login, Register)
- **Commit**: `feat: setup frontend foundation with auth pages`

### Milestone 6: Frontend Dashboard
- Task list page with search, filter, pagination
- Task create/edit forms with validation
- Task detail view
- Loading/error/empty states
- Dark mode toggle
- **Commit**: `feat: implement task management UI`

### Milestone 7: Optimistic Updates & Polish
- Add optimistic updates for task mutations
- Infinite scrolling option
- Confirmation dialogs for delete
- Toast notifications
- **Commit**: `feat: add optimistic updates and infinite scrolling`

### Milestone 8: Testing
- Backend unit tests (services, utilities)
- Frontend component tests
- **Commit**: `test: add unit tests`

### Milestone 9: Docker & Documentation
- Dockerfile for server
- docker-compose.yml (server + db)
- README with full documentation
- API collection (Postman/Insomnia)
- **Commit**: `docs: add documentation and docker support`

---

## PHASE 7-10: Implementation

Proceeding with implementation now — one milestone at a time.
