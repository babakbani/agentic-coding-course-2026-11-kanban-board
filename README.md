# Kanban Board

A local, single-user Kanban board: boards with columns (Backlog, In Progress,
Review, Done by default), cards you can drag between columns, labels, due
dates, emojis, alarms, search and label filters. There is a dark-mode switch,
a Settings button (gear) with five colour schemes, and a status bar showing
the API connection, a summary of the open board, and the date and time.

It is two programs that run side by side:

| Part | Tech | Folder | Address |
|---|---|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, dnd-kit, Zustand, React Query | `src/` | http://localhost:3000 |
| Backend | Python, FastAPI, SQLAlchemy, SQLite | `backend/` | http://localhost:8000 |

The frontend calls the backend's REST API; the backend stores everything in
one SQLite file, `backend/kanban.db`.

## Quick start with Docker

If you have Docker (Docker Desktop on Windows/macOS; on WSL, turn on
*Settings → Resources → WSL integration* for your distro), you can skip all
the steps below:

```bash
docker compose up --build
```

Then open http://localhost:3000 and click **New board**. The API is at
http://localhost:8000/docs. Data is kept in the `kanban-data` Docker volume
between runs; `docker compose down -v` deletes it.

The API address is built into the frontend, so if you change the backend's
port, change `NEXT_PUBLIC_API_URL` in `docker-compose.yml` too and rebuild.

## Prerequisites

- **Node.js 20.9 or newer** (22 LTS recommended) — Next.js 16 will not run on
  older versions. Check with `node -v`. If you don't have it, install it with
  [nvm](https://github.com/nvm-sh/nvm):

  ```bash
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
  # open a new terminal, then:
  nvm install 22
  ```

- **Python 3.10 or newer**. Check with `python3 --version`.

All commands below are run from the project root (the folder this README is in).

## 1. Install the packages

### Backend

```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
```

> **Ubuntu / WSL:** if the first command says `ensurepip is not available`,
> either install it with `sudo apt install python3-venv`, or use virtualenv
> instead (no sudo needed):
>
> ```bash
> pip3 install --user virtualenv
> ~/.local/bin/virtualenv backend/.venv
> ```
>
> **Windows (PowerShell):** use `python -m venv backend\.venv` and
> `backend\.venv\Scripts\pip install -r backend\requirements.txt`.

### Frontend

```bash
npm install
```

## 2. Start the backend

```bash
backend/.venv/bin/uvicorn backend.main:app --reload --port 8000
```

Run it **from the project root**, not from inside `backend/` — the code
imports itself as the `backend` package.

Check it works:

- http://localhost:8000/health should answer `{"status":"ok"}`
- http://localhost:8000/docs shows every API endpoint and lets you try them

The database file `backend/kanban.db` is created automatically on first start.

## 3. Start the frontend

In a **second terminal**, from the project root:

```bash
npm run dev
```

Open http://localhost:3000. You should see your boards; click one to open it.
If the page says "Failed to load boards", the backend isn't running — go back
to step 2.

The frontend expects the backend at `http://localhost:8000`. To point it
somewhere else, set `NEXT_PUBLIC_API_URL` before starting, for example
`NEXT_PUBLIC_API_URL=http://localhost:9000 npm run dev`.

## Other commands

| Command | What it does |
|---|---|
| `npm run build` | Production build of the frontend |
| `npm start` | Serve that production build |
| `npm run type-check` | Check TypeScript types without building |
| `npm run lint` | Check the code with ESLint (config in `eslint.config.mjs`) |

## Resetting the data

Stop the backend, then delete `backend/kanban.db`, `backend/kanban.db-wal` and
`backend/kanban.db-shm`. A fresh, empty database is created on the next start.

## Project layout

```
backend/
  main.py           FastAPI app: CORS, routers, /health
  database.py       SQLite connection
  models.py         Tables: Board, Column, Card, Label, CardLabel
  schemas.py        Request/response validation
  routers/          /api/boards, /api/columns, /api/cards endpoints
src/
  app/              Pages: dashboard (page.tsx) and board view (board/[id])
  components/       Board UI (board/) and small building blocks (ui/)
  hooks/            Data fetching (useBoard) and drag-and-drop
  store/            Zustand store: the board on screen, filters
  lib/api.ts        API client; converts the backend's snake_case to camelCase
  types/board.ts    Shared TypeScript types
```
