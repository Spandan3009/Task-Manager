# Task Manager App

A hands-on training project for learning JavaScript and TypeScript. You will build a task management app in three phases, starting with plain HTML/JS and ending with a production-grade TypeScript web app.

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or later (`node -v`)
- npm (bundled with Node.js)
- Git and a code editor (VS Code recommended)

## Project Structure

```text
task-manager-app-js/
├── public/                 # Phase 1: front-end
│   ├── index.html          # Page markup
│   ├── css/styles.css      # Styles
│   └── js/
│       ├── app.js          # DOM management and event delegation
│       └── taskService.js  # CRUD operations on in-memory storage
├── api/                    # Phase 2: created by you
├── package.json
└── README.md
```

The files under `public/` are intentionally empty. Filling them in is your assignment.

## Phases

### Phase 1: Front-end with in-memory storage

Build the UI in `public/` using plain HTML, CSS and JavaScript only (no frameworks).

- `index.html`: design the task manager page (task form, task list, filters, etc.).
- `js/app.js`: DOM rendering and event handling. Use **event delegation** for task list actions (complete, edit, delete).
- `js/taskService.js`: create, read, update and delete tasks, stored in an in-memory array or object.

To run: open `public/index.html` in a browser, or serve it with `npx serve public`.

### Phase 2: Back-end API

Create an `api/` folder and build an Express app.

- Set up Express and an endpoint for each CRUD operation (`GET`, `POST`, `PUT/PATCH`, `DELETE` on `/tasks`).
- Move the service functions from `taskService.js` into the API.
- Make the front-end call the API with `fetch`.
- Build it production-grade: layered structure (routes, controllers, services), input validation, centralized error handling, config via environment variables (`.env`, never committed), logging, and tests.

### Phase 3: Migrate to TypeScript

Convert the JavaScript app to TypeScript.

- Install the packages (`typescript`, `@types/node`, `@types/express`, `tsx`, etc.).
- Add a `tsconfig.json`, then migrate file by file (`.js` to `.ts`), adding types and interfaces for tasks and API payloads.
- Compile to `dist/` (already git-ignored) and run from there.

## Working Guidelines

- Create a feature branch per phase and open a pull request for review.
- Commit small and often, with meaningful messages.
- Do not commit `node_modules/`, `.env` or build output.
