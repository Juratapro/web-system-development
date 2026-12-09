# Task List

Full-stack web application to manage a personal to-do list. Each user creates an account, logs in and manages their own tasks. A user can only see and change their own tasks.

Authors: Manuel Malia and José Jurado.

## Features

- Register a new user (username of at least 3 characters, password of at least 8).
- Log in and log out. The session is kept in the browser, so it survives a page reload.
- Protected page: the task list is only shown to logged-in users.
- See your tasks.
- Create a task (the form does not allow an empty title).
- Mark a task as done or undo it. Done tasks are shown crossed out.
- Delete a task.
- Loading message while the tasks are being fetched, and error messages when a request fails.

## Technology stack

| Part | Technologies |
|---|---|
| Frontend | Vite, React, React Router, axios, CSS |
| Backend | Node.js, Express, Zod (validation), bcrypt (password hashing), jsonwebtoken (JWT), cors, dotenv |
| Database | PostgreSQL, with the `pg` library |

## Project structure

```
project/
├── backend/
│   ├── index.js          Express server: middleware and API routes
│   ├── db/
│   │   ├── pool.js       Connection to PostgreSQL
│   │   ├── schema.sql    Table definitions
│   │   └── seed.js       Creates the tables and a test user
│   └── .env              Environment variables (not in git)
└── frontend/
    └── src/
        ├── main.jsx            Routes
        ├── UserContext.jsx     Logged-in user and token (saved in localStorage)
        ├── index.css           Styles
        ├── components/         Layout, Header, ProtectedRoute
        ├── pages/              Login, Register, Tasks
        └── services/           users.js and tasks.js (requests to the API with axios)
```

## Local setup

### Requirements

- Node.js 20.19 or newer (22 or newer recommended)
- Docker (to run PostgreSQL), or a local PostgreSQL installation

### 1. Start the database

```bash
docker run -d --name tasks-db -e POSTGRES_PASSWORD=your_password -e POSTGRES_DB=tasks -p 5432:5432 postgres
```

If the container already exists, start it with `docker start tasks-db`.

### 2. Backend

```bash
cd project/backend
npm install
```

Create a file called `.env` inside `project/backend` (see [Environment variables](#environment-variables)). Then create the tables and the test user:

```bash
npm run seed
```

The seed only has to be run once. If you run it again it fails, because the tables already exist.

Start the server:

```bash
npm run dev
```

The API runs on `http://localhost:3001`.

### 3. Frontend

In another terminal:

```bash
cd project/frontend
npm install
npm run dev
```

Open `http://localhost:5173` in the browser.

### Test user

The seed creates this user:

- username: `pepe`
- password: `password123`

You can also create a new user on the Register page.

## Environment variables

File `project/backend/.env`:

```
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=tasks
SECRET=a_long_random_text
```

| Variable | What it is |
|---|---|
| `PORT` | Port where the Express server listens. |
| `DB_HOST` | Address of the PostgreSQL server. |
| `DB_PORT` | Port of PostgreSQL. |
| `DB_USER` | PostgreSQL user. |
| `DB_PASSWORD` | Password of that user (the one used in `docker run`). |
| `DB_NAME` | Name of the database. |
| `SECRET` | Secret text used to sign and verify the JWT tokens. |

The `.env` file is listed in `.gitignore`, so it is never uploaded to GitHub.

## Database schema

Two tables. Each task belongs to one user through the foreign key `tasks.user_id`.

```mermaid
erDiagram
    users ||--o{ tasks : "has"
    users {
        SERIAL id PK
        TEXT username "UNIQUE, NOT NULL"
        TEXT password_hash "NOT NULL"
    }
    tasks {
        SERIAL id PK
        TEXT title "NOT NULL"
        BOOLEAN done "NOT NULL, DEFAULT false"
        INTEGER user_id FK "NOT NULL, REFERENCES users(id)"
    }
```

- One user has zero or many tasks. One task belongs to exactly one user.
- Passwords are never stored: only the bcrypt hash.
- All queries are parameterized (`$1`, `$2`...) to prevent SQL injection.

The SQL is in [backend/db/schema.sql](backend/db/schema.sql).

## API documentation

Base URL: `http://localhost:3001/api`

All bodies are JSON. The task routes need the token from the login in this header:

```
Authorization: Bearer <token>
```

| Method | Endpoint | Token | Description |
|---|---|---|---|
| POST | `/users` | No | Register a new user |
| POST | `/login` | No | Log in and get a token |
| GET | `/tasks` | Yes | Get all the tasks of the logged-in user |
| GET | `/tasks/:id` | Yes | Get one task |
| POST | `/tasks` | Yes | Create a task |
| PUT | `/tasks/:id` | Yes | Update a task (title and done) |
| DELETE | `/tasks/:id` | Yes | Delete a task |

### POST /api/users

Request:

```json
{ "username": "pepe", "password": "password123" }
```

Responses:

- `201 Created`: `{ "id": 1, "username": "pepe" }`
- `400 Bad Request`: `{ "error": "username needs 3 characters and password 8" }`
- `409 Conflict`: `{ "error": "username already taken" }`

### POST /api/login

Request:

```json
{ "username": "pepe", "password": "password123" }
```

Responses:

- `200 OK`: `{ "token": "eyJhbGciOi...", "username": "pepe" }`
- `401 Unauthorized`: `{ "error": "invalid username or password" }`

The token expires after 1 hour.

### GET /api/tasks

Responses:

- `200 OK`:

```json
[
  { "id": 1, "title": "Buy bread", "done": false, "user_id": 1 },
  { "id": 2, "title": "Study React", "done": true, "user_id": 1 }
]
```

### GET /api/tasks/:id

Responses:

- `200 OK`: `{ "id": 1, "title": "Buy bread", "done": false, "user_id": 1 }`
- `400 Bad Request`: `{ "error": "malformatted id" }` (the id is not a number)
- `404 Not Found`: `{ "error": "task not found" }` (it does not exist or belongs to another user)

### POST /api/tasks

Request:

```json
{ "title": "Buy bread" }
```

Responses:

- `201 Created`: `{ "id": 3, "title": "Buy bread", "done": false, "user_id": 1 }`
- `400 Bad Request`: `{ "error": "title is required" }`

### PUT /api/tasks/:id

Request (both fields are required):

```json
{ "title": "Buy bread", "done": true }
```

Responses:

- `200 OK`: `{ "id": 3, "title": "Buy bread", "done": true, "user_id": 1 }`
- `400 Bad Request`: `{ "error": "malformatted id" }` or `{ "error": "title is required and done must be true or false" }`
- `404 Not Found`: `{ "error": "task not found" }`

### DELETE /api/tasks/:id

Responses:

- `204 No Content`: no body
- `400 Bad Request`: `{ "error": "malformatted id" }`
- `404 Not Found`: `{ "error": "task not found" }`

### Common errors

| Status | When | Body |
|---|---|---|
| `401` | No token in a task route | `{ "error": "token missing" }` |
| `401` | Wrong or expired token | `{ "error": "token invalid" }` |
| `400` | The body is not valid JSON | `{ "error": "malformatted JSON" }` |
| `404` | The route does not exist | `{ "error": "unknown endpoint" }` |
| `500` | Unexpected server error | `{ "error": "something went wrong" }` |

## Security

- Passwords are hashed with bcrypt before saving them.
- The login returns a JWT signed with `SECRET`. The `checkToken` middleware verifies it in every task route.
- The user id is always taken from the token, never from the request body. Every task query filters by `user_id`, so a user cannot read, change or delete the tasks of another user.
- Requests and errors are handled by middleware: a request logger, an unknown endpoint handler and an error handler.
