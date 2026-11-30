# Task Manager

A plain HTML, CSS, and JavaScript task manager backed by an Express 5 API and PostgreSQL.

## Requirements

- Node.js 22 or later
- PostgreSQL

## Local setup

1. Create a PostgreSQL database named `task_app`.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your local connection string.
3. Run the schema against that database, for example:

   ```sh
   psql "postgresql://postgres:your_password@localhost:5432/task_app" -f api/db/schema.sql
   ```

4. Install dependencies and start the app:

   ```sh
   npm install
   npm start
   ```

5. Open <http://localhost:3000>. Keep `.env` private; only `.env.example` belongs in version control.

Express serves the frontend and API from the same origin. Task data lives in PostgreSQL, so it remains available after browser reloads and server restarts, and other open tabs can see changes after refreshing.

## API

All task fields are validated by the service. Status values are `pending` and `completed`; the UI displays them as Pending and Completed.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/tasks?search=&status=&sort=` | List tasks, optionally filtering title (case-insensitive substring), status, and `newest`/`oldest` order |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create from `title`, `description`, and `status` |
| PATCH | `/api/tasks/:id` | Update one or more of `title`, `description`, and `status` |
| DELETE | `/api/tasks/:id` | Delete one task |
| PATCH | `/api/tasks/bulk` | Update selected tasks with `{ "ids": [1, 2], "status": "completed" }` |
| POST | `/api/tasks/bulk-delete` | Delete selected tasks with `{ "ids": [1, 2] }` |

Successful requests return 200 (201 for create); invalid input returns 400, missing valid task IDs return 404, and unexpected failures return 500. Bulk operations validate all IDs in one transaction and make no changes if any ID is missing.

## Additional exercises

- Run `node exercises/promises-demo.js` to compare sequential and parallel waits, `Promise.all` and `Promise.allSettled`, and event-loop callbacks inside an I/O callback.
- Use DevTools or `curl` to try invalid input, nonexistent IDs, invalid bulk requests, and an unavailable server. Compare JSON HTTP errors with browser/network failures.
- After a bulk request containing one missing ID fails, query `SELECT id, status FROM tasks;` to confirm no rows were changed.
- Compare a parameterized query such as `WHERE id = $1` with constructing SQL by concatenating input; explain why placeholders keep values separate from SQL syntax.
