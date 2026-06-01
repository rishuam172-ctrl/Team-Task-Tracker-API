# Team Task Tracker API

 REST API for team-based task management with JWT authentication, role-based access control, Redis caching, and Docker containerization.

---

## Tech Stack

| Runtime | Node.js + Express |
| Database | PostgreSQL 16 via Sequelize 6 |
| Cache | Redis via ioredis |
| Auth | JWT (access + refresh tokens) |
| Container | Docker + Docker Compose |

---

## Quick Start

```bash
Setup & Run Instructions
Prerequisites

Before running the project, ensure the following are installed:

Docker Desktop (latest version)
Docker Compose
Node.js 18+ (for local development)
Git

Verify installation:

docker --version
docker compose version
node -v
npm -v
Clone Repository
git clone [<repository-url>](https://github.com/rishuam172-ctrl/Team-Task-Tracker-API.git)
cd team-task-tracker-api
Configure Environment Variables

Copy the example environment file:

cp .env.example .env

Update the required secrets:

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
Running with Docker (Recommended)
Start Services
docker compose up -d --build

This starts:

Node.js API
PostgreSQL
Redis
Check Running Containers
docker ps
Run Database Migrations
docker compose run --rm migrate
Seed Demo Data
docker compose run --rm seed
Verify API Health
curl http://localhost:3000/api/health

Expected response:

{
  "status": "ok",
  "message": "Task Tracker API is running"
}
Local Development Setup
Install Dependencies
npm install
Configure Local Services

Make sure PostgreSQL and Redis are running locally.

Update .env:

DB_HOST=localhost
REDIS_HOST=localhost
Run Migrations
npm run migrate
Start Development Server
npm start

The API will be available at:

http://localhost:3000





```

**Demo credentials (after seed):**
| Role | Email | Password |
|---|---|---|
| ADMIN | admin@acme.com | Password1 |
| MANAGER | manager@acme.com | Password1 |
| MEMBER | member@acme.com | Password1 |

---

## API Reference

### Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | — | Create org + admin user |
| POST | /api/auth/login | — | Login, receive tokens |
| POST | /api/auth/refresh | — | Rotate refresh token |
| POST | /api/auth/logout | — | Revoke refresh token |
| GET  | /api/auth/me | Bearer | Current user info |

### Tasks

| Method | Path | Min Role | Description |
|---|---|---|---|
| GET | /api/tasks | MEMBER | List tasks (filtered/paginated) |
| GET | /api/tasks/:id | MEMBER | Get single task |
| POST | /api/tasks | MANAGER | Create task |
| PATCH | /api/tasks/:id | MEMBER* | Update task fields |
| PATCH | /api/tasks/:id/status | MEMBER* | Transition status |
| DELETE | /api/tasks/:id | MANAGER | Delete task |

*MEMBER can only act on tasks assigned to them.

### Users (ADMIN only)

`GET /api/users`, `POST /api/users`, `GET /api/users/:id`, `PATCH /api/users/:id`, `DELETE /api/users/:id`

### Projects

| Method | Min Role | Description |
|---|---|---|
| GET | MEMBER | List / get projects |
| POST/PATCH | MANAGER | Create / update project |
| DELETE | ADMIN | Delete project |

---

## Request / Response Format

### Error Response
```json
{
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "due_date must be a future date",
  "details": [{ "field": "dueDate", "message": "due_date must be a future date" }]
}
```

### Paginated Response
```json
{
  "status": 200,
  "data": [...],
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 20,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
``\

---

## Status Transitions

```
TODO - IN_PROGRESS - IN_REVIEW - DONE

```

Only the assignee or a MANAGER can advance a task's status.

---

## Database Schema Design

### Schema Overview

```
organizations
  id (PK, UUID)
  name, slug (unique), description

users
  id (PK, UUID)
  organization_id (FK → organizations)
  name, email, password_hash, role, is_active
  UNIQUE(email, organization_id)

projects
  id (PK, UUID)
  organization_id (FK → organizations)
  name, description, is_active

tasks
  id (PK, UUID)
  project_id (FK → projects)
  title, description, priority, status
  assignee_id (FK → users, nullable)
  created_by (FK → users)
  due_date

refresh_tokens
  id (PK, UUID)
  user_id (FK → users)
  token_hash (hashed opaque token)
  expires_at, is_revoked, replaced_by (audit chain)
```

### Design Decisions

**1. UUID primary keys over auto-increment integers**
UUIDs prevent enumeration attacks (no `/users/1`, `/users/2` guessing), enable distributed ID generation without DB coordination, and are safe to expose in URLs.

**2. Composite unique index on `(email, organization_id)` in users**
A user's email only needs to be unique within an organization, not globally. This enables multi-tenancy: the same person can belong to different organizations with the same email.

**3. Indexes on `status`, `assignee_id`, `due_date`, and `(assignee_id, status)`**
- `status` and `priority` are the most common filter columns in the list-tasks endpoint.
- `assignee_id` is queried every time a MEMBER loads their task list.
- `due_date` supports future sorting/filtering by deadline.
- Composite `(assignee_id, status)` matches the most common query pattern (tasks for assignee X in status Y) exactly, avoiding a two-column scan.

**4. Soft-delete via `is_active` flag vs hard delete on users**
Users are not hard-deleted because deleting a user would orphan task history. Instead `is_active = false` deactivates them while preserving referential integrity.

**5. Refresh token hashing**
Refresh tokens are stored as SHA-256 hashes. The raw token is only ever returned once at issue time and never persisted, preventing credential exposure from a database breach.

---

## Cache Invalidation Strategy

Redis caches are scoped to `task-list:<orgId>:<assigneeId>` keys.

### cached
- Task list results per assignee per org (default page/limit, no extra filters).
- TTL: 5 minutes (configurable via `CACHE_TTL`).

### Invalidation triggers
| Event | Keys invalidated |
|---|---|
| Task created | All `task-list:<orgId>:*` |
| Task updated (fields) | Assignee key + `all` key |
| Task deleted | Assignee key + `all` key |
| Status transition | Assignee key + `all` key |

### Implementation
`SCAN` (not `KEYS`) is used for pattern-based invalidation to avoid blocking the Redis event loop on large datasets. Cache failures are non-fatal — the API falls through to the database silently, so Redis downtime does not break the API.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | 3000 | Server port |
| `DB_HOST` | postgres | PostgreSQL host |
| `DB_NAME` | tasktracker | Database name |
| `JWT_ACCESS_SECRET` | — | **Must set in production** |
| `JWT_REFRESH_SECRET` | — | **Must set in production** |
| `JWT_ACCESS_EXPIRES_IN` | 15m | Access token lifetime |
| `JWT_REFRESH_EXPIRES_IN` | 7d | Refresh token lifetime |
| `CACHE_TTL` | 300 | Redis cache TTL (seconds) |

---

## Development

```bash
# Local dev (without Docker — requires local Postgres + Redis)
npm install
cp .env.example .env   # set DB_HOST=localhost, REDIS_HOST=localhost
npm run migrate
npm run seed
npm run dev
```

---

## Security Highlights

- Passwords hashed with bcrypt (12 rounds)
- Refresh tokens stored as SHA-256 hashes only
- Token reuse detection: reusing a revoked refresh token invalidates the entire user's token family
- Rate limiting: 200 req/15min globally, 20 req/15min on auth endpoints
- Helmet sets 11 security-related HTTP headers
- Request body limited to 10kb to prevent payload attacks
- Non-root Docker user (UID 1001)
