# News API

A production-ready RESTful News API built with Node.js, TypeScript, Express, Prisma (PostgreSQL), BullMQ (Redis), and Zod.

## Tech Stack

| Concern | Choice |
|---------|--------|
| Runtime | Node.js 22 LTS + TypeScript 5 |
| Framework | Express.js |
| ORM | Prisma (schema-first, auto-generated types) |
| Database | PostgreSQL |
| Validation | Zod (TypeScript-first schemas) |
| Auth | jsonwebtoken + Argon2 |
| Job Queue | BullMQ + Redis |
| Testing | Jest + supertest + jest-mock-extended |
| Rate Limiting | Redis sliding-window |

## Architecture

Modular layered architecture with Repository + Service pattern:

- **Routes** define HTTP endpoints and attach middleware
- **Controllers** handle HTTP concerns (parse request, send response)
- **Services** contain business logic
- **Repositories** abstract data access through Prisma

## Prerequisites

- Node.js 22+
- PostgreSQL
- Redis

## Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <repo-url>
   cd challenge
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your database and Redis connection strings
   ```

3. **Run database migrations:**
   ```bash
   npx prisma migrate dev --name init
   ```

4. **Generate Prisma client:**
   ```bash
   npx prisma generate
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:password@localhost:5432/newsapi` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | Secret key for JWT signing | `your-secret-key` |
| `JWT_EXPIRATION` | JWT token expiration | `24h` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |

## API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | No | Register a new user |
| POST | `/api/auth/login` | No | Login and receive JWT |

### Articles (Author only)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/articles` | Author | Create an article |
| GET | `/api/articles/me` | Author | List own articles (paginated) |
| PUT | `/api/articles/:id` | Author | Update own article |
| DELETE | `/api/articles/:id` | Author | Soft-delete own article |

### Public Feed
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/articles` | Optional | Public feed with filters |
| GET | `/api/articles/:id` | Optional | Single article + read tracking |

**Feed query parameters:** `category`, `author`, `keyword`, `page`, `size`

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/author/dashboard` | Author | Articles with total views |

## Key Features

- **Soft Delete**: Articles are never permanently deleted; `DELETE` sets `deletedAt` timestamp
- **Non-Blocking Read Tracking**: Read logs are created fire-and-forget to avoid blocking responses
- **Daily Analytics Aggregation**: BullMQ cron job aggregates ReadLogs into DailyAnalytics at midnight UTC
- **Rate Limiting**: Redis sliding-window prevents read-log spam (5 reads per article per user per 60s)
- **Standardized Responses**: All responses follow `{ Success, Message, Object, Errors, PageNumber, PageSize, TotalSize }` format

## Testing

```bash
npm test
```

Tests use `jest-mock-extended` to mock the Prisma client, testing all HTTP endpoints via supertest without requiring a live database.
