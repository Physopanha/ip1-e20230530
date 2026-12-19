# ITC Student Lost and Found Portal

A full-stack campus Lost and Found portal built for the Institute of Technology of Cambodia (ITC) to connect students with the Student Association (SA).

**Stack:** Vue 3 + TypeScript (Pinia) · NestJS · PostgreSQL + Prisma · Docker

---

## Prerequisites

- **Node.js** (v18+ recommended)
- **Docker Desktop** (for PostgreSQL)

---

## Quick Start (Backend + Database)

### 1. Start PostgreSQL in Docker
From the repository root (`lost-and-found-portal/`):
```bash
docker compose up -d
```

### 2. Configure Environment Variables
Copy the example environment file inside `api/`:
```bash
cd api
cp .env.example .env
```
Ensure `DATABASE_URL` in `api/.env` matches your `docker-compose.yml` PostgreSQL credentials.

### 3. Install Dependencies, Migrate, and Seed
```bash
npm install
npx prisma migrate dev
npx prisma db seed
```

### 4. Run the NestJS API
```bash
npm run start:dev
```
The API will be available at `http://localhost:3000/api` (e.g., `GET /api/tickets`, `GET /api/categories`, `GET /api/users`).

---

## Running the Frontend (M1 Prototype)

In a separate terminal from the repository root:
```bash
cd web
npm install
npm run dev
```

---

## Seeded Accounts

All seeded accounts use the default password: `password123`

| Role | Student / Staff ID | Email | Full Name |
| :--- | :--- | :--- | :--- |
| `REQUESTER` | `e20230530` | `e20230530@itc.edu.kh` | Sopanha Phy |
| `AGENT` | `staff001` | `staff001@itc.edu.kh` | SA Staff Member |
| `ADMIN` | `admin001` | `admin001@itc.edu.kh` | Portal Admin |

---

## Project Structure & Documentation

- `api/` — NestJS REST API, Prisma schema, migrations, and seed script
- `web/` — Vue 3 + TypeScript frontend application
- `docs/api.md` — REST API contract
- `docs/erd.md` — Entity-Relationship Diagram (Mermaid)
- `PROPOSAL.md` — Project scope, user stories, and requirements
- `MILESTONES.md` — Milestone reflections (M1 & M2)
