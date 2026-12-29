# Tawafeq backend

Node.js, Express, and MongoDB API for the anonymous message wall.

## Setup

1. Install Node.js 20.19.0 or newer and start a MongoDB instance.
2. From this directory, install dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env`, then set `MONGODB_URI` and a long random
   `ADMIN_API_KEY`.
4. Start the API:

   ```sh
   npm run dev
   ```

The API listens on port `3000` by default. Set `CORS_ORIGIN` to a
comma-separated list of deployed frontend origins. When it is empty, the API
allows requests from any origin; CORS is not an authorization mechanism.

## Endpoints

- `GET /api/health` — API and database connection status.
- `GET /api/posts?q=search&limit=100` — newest posts, optionally searched by
  message text.
- `POST /api/posts` — publish `{ "text": "...", "name": "optional" }`.
  Messages are limited to 3–1000 characters, names to 30 characters, and
  contact details are rejected. Anonymous publishing is limited to 10 requests
  per minute per client IP.
- `POST /api/posts/:id/reports` — report a post; limited to 20 requests per
  minute per client IP.
- `POST /api/posts/:id/reactions` — increment a post's `likes` or `dislikes`
  with `{ "type": "like" }` or `{ "type": "dislike" }`. Reactions are
  anonymous, repeatable, and have no application-level rate limit.
- `GET /api/posts/:id/comments?limit=20&offset=0` — list a post's comments in
  chronological order, with pagination metadata.
- `POST /api/posts/:id/comments` — add `{ "text": "...", "name": "optional" }`.
  Comments are limited to 3–500 characters, names to 30 characters, and
  contact details are rejected. Anonymous comments are limited to 10 requests
  per minute per client IP.
- `GET /api/admin/reports` — view reported posts.
- `DELETE /api/admin/posts/:id` — remove a post.
- `DELETE /api/admin/comments/:id` — remove a comment.
- `GET /api/settings/avatar` — get the site-wide avatar style (`image` or
  `initial`).
- `PUT /api/admin/settings/avatar` — change the site-wide avatar style with
  `{ "style": "image" }` or `{ "style": "initial" }`.

Admin endpoints require the `x-admin-key` header matching `ADMIN_API_KEY`.
Keep that key on a trusted server; do not embed it in frontend code.

For deployment to Vercel, follow the step-by-step guide in
[VERCEL_DEPLOYMENT.txt](./VERCEL_DEPLOYMENT.txt).

## Source structure

- `src/routes/` maps HTTP paths and middleware to controller functions.
- `src/controller/` contains the health, post, report, settings, and admin endpoint handlers.
- `src/middleware/` contains admin authorization and error handling.
- `src/models/` defines the MongoDB models.
- `src/utils/` contains shared input-validation helpers.
