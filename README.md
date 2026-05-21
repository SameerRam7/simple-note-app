# Notes App 📝

A minimal full-stack note-taking web app built with **React + TypeScript**, **Go (REST API)**, and **PostgreSQL**.

---

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | React 18 · TypeScript · Vite            |
| Backend  | Go 1.21+ · gorilla/mux · lib/pq         |
| Database | PostgreSQL (DBeaver for GUI management) |

---

## Project Structure

```
.
├── backend/             # Go REST API
│   ├── cmd/server/      # Main entry point
│   ├── internal/
│   │   ├── database/    # DB connection
│   │   ├── models/      # Note struct
│   │   └── handlers/    # HTTP handlers
│   └── migrations/      # SQL migration files
└── frontend/            # React + Vite app
    └── src/
        ├── api/         # API client
        ├── components/  # UI components
        └── types/       # TypeScript interfaces
```

---

## Prerequisites

- [Go 1.21+](https://go.dev/dl/)
- [Node.js 18+](https://nodejs.org/) + npm
- [PostgreSQL 14+](https://www.postgresql.org/download/)
- [DBeaver](https://dbeaver.io/) (optional, for DB GUI)

---

## 1. Database Setup

### Create the database

Using psql or DBeaver, run:

```sql
CREATE DATABASE notesdb;
```

### Run the migration

Open `backend/migrations/001_create_notes.sql` in DBeaver (or paste into psql):

```sql
CREATE TABLE IF NOT EXISTS notes (
    id         BIGSERIAL PRIMARY KEY,
    title      VARCHAR(255) NOT NULL,
    content    TEXT         NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes (updated_at DESC);
```

### DBeaver Connection

1. Open DBeaver → **Database** → **New Connection** → choose **PostgreSQL**
2. Host: `localhost`, Port: `5432`
3. Database: `notesdb`
4. Username: `postgres`, Password: *(your password)*
5. Click **Test Connection** then **Finish**
6. In the SQL editor you can now view, query, and manage the `notes` table.

---

## 2. Backend (Go API)

### Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials
```

### Run the server

```bash
cd backend
go run ./cmd/server/
```

Server starts on **http://localhost:8080**

### API Endpoints

| Method | Path              | Description         |
|--------|-------------------|---------------------|
| GET    | /api/notes        | Get all notes       |
| GET    | /api/notes/{id}   | Get note by ID      |
| POST   | /api/notes        | Create a note       |
| PUT    | /api/notes/{id}   | Update a note       |
| DELETE | /api/notes/{id}   | Delete a note       |

---

## 3. Frontend (React + Vite)

### Install dependencies

```bash
cd frontend
npm install
```

### Run the dev server

```bash
npm run dev
```

App opens on **http://localhost:5173**

> The Vite dev server automatically proxies `/api/*` requests to `http://localhost:8080`, so no CORS configuration is needed during development.

### Build for production

```bash
npm run build
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable    | Default   | Description               |
|-------------|-----------|---------------------------|
| DB_HOST     | localhost | PostgreSQL host            |
| DB_PORT     | 5432      | PostgreSQL port            |
| DB_USER     | **********| PostgreSQL user            |
| DB_PASSWORD | **********| PostgreSQL password        |
| DB_NAME     | notesdb   | Database name              |
| DB_SSLMODE  | disable   | SSL mode                   |
| PORT        | 8080      | HTTP server port           |

---

## Features

- ✅ Create notes with title and content
- ✅ View all notes in a card grid (ordered by most recently updated)
- ✅ Open a note to see full detail + timestamps
- ✅ Edit a note (pre-filled form)
- ✅ Delete a note (with confirmation modal)
- ✅ Loading and error states
- ✅ Title validation
- ✅ Premium dark-mode UI with animations
