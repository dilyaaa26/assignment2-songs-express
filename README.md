# Assignment 2 — Web Application Architecture with Express (Songs API)

- **Full name:** Dilnaz Nurmaganova
- **Group:** SE-2537
- **Student ID:** 252787 (last digit: `7`)
- **Variant:** 7 — Songs (`/api/songs`)

## Install & Run

Requires Node.js 22+ and npm. Only `express` (v5) is used as a runtime dependency.

```bash
npm install
npm start
```

For development (auto-restart on file changes):

```bash
npm run dev
```

## Endpoints

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| `GET` | `/` | API info | `200` | `405` |
| `GET` | `/api/songs` | List all songs | `200` | `405` |
| `GET` | `/api/songs?artist=<value>` | Filter songs by artist (case-insensitive exact match) | `200` | `405` |
| `GET` | `/api/songs/:id` | Get one song by ID | `200` | `404`, `405` |
| `POST` | `/api/songs` | Create a new song | `201` + `Location` | `400`, `405` |
| `PUT` | `/api/songs/:id` | Replace an existing song (all fields required) | `200` | `400`, `404`, `405` |
| `PATCH` | `/api/songs/:id` | Partially update a song | `200` | `400`, `404`, `405` |
| `DELETE` | `/api/songs/:id` | Delete a song | `204` (empty body) | `404`, `405` |
| `ANY` | Any other path | Unknown route | — | `404` |

## Architecture

Every incoming HTTP request first passes through global middleware registered in `src/app.js`: `requestId` assigns a unique UUID to `req.id` and sets the `X-Request-Id` header, `logger` records the timestamp, short request ID, method, URL, status code, and duration on response finish, and `express.json()` parses JSON bodies. Next, the request is matched by the Express router (`src/routes/song.routes.js`), which maps HTTP methods and paths to the reusable `validate` middleware (for `POST`, `PUT`, and `PATCH`) and controller functions (`src/controllers/song.controller.js`), returning `405` with an `Allow` header for unsupported methods. The controller reads request data (`req.params`, `req.query`, `req.validatedBody`), delegates all file I/O (`fs/promises`) and domain rules to the model (`src/models/song.model.js`), and sends back the JSON response with the appropriate status code. Unmatched paths fall through to `notFound` (404), and any synchronous or asynchronous errors (including invalid JSON syntax errors) are caught by the centralized four-argument `errorHandler` registered last.

## What Express Replaced

1. **Manual stream-based body parsing (`parseBody`):** In Assignment 1, request chunks were collected via `req.on('data')` and `req.on('end')` and parsed with `JSON.parse`. Express replaces this with `express.json()`.
2. **Manual URL and regex routing (`src/router.js`):** Instead of parsing `new URL(...)` and matching `/^\/api\/songs\/([^/]+)$/` with regex, Express provides `express.Router()`, `router.route()`, automatic `:id` extraction via `req.params`, and query parsing via `req.query`.
3. **Manual JSON response helpers (`sendJson` / `sendError`):** Instead of calling `res.writeHead()`, computing `Content-Length` with `Buffer.byteLength`, and calling `res.end(JSON.stringify(...))`, Express provides `res.status()`, `res.set()`, and `res.json()`.
4. **Manual `try/catch` around router and server creation:** Express 5 automatically forwards rejected promises from `async` route handlers and middleware to the centralized `(err, req, res, next)` error handler, replacing the top-level `http.createServer` try/catch wrapper.

## AI Usage Statement

AI tools were used to help refactor the Assignment 1 codebase into the Express 5 MVC structure, create the custom middleware, update the Postman collection with the 5th error case, and draft the README.
