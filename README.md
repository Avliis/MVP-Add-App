# Ads Management System

Minimal ads management system with full **CRUD** (Create, Read, Update, Delete). Ads can include up to **two** of the media types: **text**, **audio**, and **video**. The system blocks any attempt to register all three at once. **Audio and video** are stored as **uploaded files**; the app stores files on disk and serves them via the API.

---

## Stack

| Layer      | Technology |
|------------|------------|
| Backend    | **Node.js** (Express.js, TypeScript, Sequelize ORM) |
| Database   | **PostgreSQL 15** |
| Frontend   | **Angular 18** (standalone components) |
| File upload| **Multer** (multipart/form-data), stored under `uploads/ads/:id/` |
| Runtime    | **Docker Compose** (Postgres, backend, frontend + nginx) |

---

## Database choice: PostgreSQL

**Why PostgreSQL (relational) for this project**

- **Structured schema**: Ads have a fixed set of fields (name, text_content, audio_url, video_url, timestamps). A relational table fits this model and keeps constraints in one place.
- **Consistency and integrity**: ACID and constraints (e.g. unique IDs) make the data predictable; easy to add categories or relations later.
- **Ecosystem**: Excellent Node.js support (Sequelize + `pg`), simple to run in Docker, standard SQL and tooling.
- **Querying**: Filtering and sorting by `created_at`, `name`, or future fields is straightforward with indexes.

A document store (e.g. MongoDB) would be a better fit for highly variable or nested ad structures. For this fixed-schema ad entity, PostgreSQL is the better fit.

---

## Business rules

- Each ad has a **name** (required).
- Each ad may have **at most two** of: **text** (content), **audio** (uploaded file), **video** (uploaded file).
- Having **all three** media types set is **not allowed**; the API returns `400` with a clear message.
- **Audio** and **video** are provided by **file upload**; the backend stores them under `uploads/ads/<adId>/` and saves the path (e.g. `/api/uploads/ads/<id>/audio.mp3`) in the database. No external URLs for audio/video.

Validation is applied on **create** and **update**.

---

## Project layout

```
Mobin/
├── backend/                    # Express API (MVC + Sequelize)
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts     # Sequelize connection
│   │   │   └── upload.ts       # Multer config, file storage helpers
│   │   ├── controllers/        # HTTP layer (adsController)
│   │   ├── db/
│   │   │   └── init.sql        # PostgreSQL schema (ads table)
│   │   ├── models/             # Sequelize models (Ad)
│   │   ├── routes/             # REST routes → controllers
│   │   ├── services/           # Business logic (AdService, mediaValidator)
│   │   └── types/              # DTOs (CreateAdInput, UpdateAdInput)
│   ├── Dockerfile
│   └── .gitignore              # dist/, uploads/, node_modules/
├── frontend/                   # Angular SPA
│   ├── src/app/
│   │   ├── pages/              # List & form (file inputs for audio/video)
│   │   ├── services/           # Ads API client (FormData for create/update)
│   │   └── models/
│   ├── nginx.conf              # Serves app + proxies /api (client_max_body_size 100M)
│   └── Dockerfile
├── docker-compose.yml          # postgres, backend (volume: uploads_data), frontend
└── README.md
```

- **Backend**: No `dist/` or `uploads/` in version control; they are generated at build time and at runtime. Only `src/` (MVC) is the source of truth.
- **Uploads**: Stored under `backend/uploads/ads/<adId>/` (e.g. `audio.mp3`, `video.mp4`). In Docker, a volume keeps them across restarts.

---

## Run with Docker Compose

**Requirements:** Docker and Docker Compose.

From the project root:

```bash
docker compose up --build
```

- **Frontend (Angular):** http://localhost:4200  
- **Backend API:** http://localhost:3000  
- **PostgreSQL:** localhost:5432 (user `postgres`, password `postgres`, database `ads_db`)

The frontend is built and served by nginx; `/api` is proxied to the backend. Uploaded audio/video are served at `/api/uploads/ads/<adId>/...`.

### Optional: run backend and frontend locally

1. **PostgreSQL** (e.g. via Docker):

   ```bash
   docker compose up postgres -d
   ```

2. **Backend** (from project root):

   ```bash
   cd backend && npm install && npm run dev
   ```

3. **Frontend** (another terminal; proxy forwards `/api` to backend):

   ```bash
   cd frontend && npm install && npm start
   ```

   Open http://localhost:4200

---

## API

Base URL: `http://localhost:3000` (or same origin via proxy when using the frontend).

| Method | Path              | Description |
|--------|-------------------|-------------|
| GET    | /api/ads          | List all ads |
| GET    | /api/ads/:id      | Get one ad |
| POST   | /api/ads          | Create ad (multipart: name, text_content, optional audio/video files) |
| PUT    | /api/ads/:id      | Update ad (multipart: optional name, text_content, optional audio/video files) |
| DELETE | /api/ads/:id      | Delete ad (and its uploaded files) |
| GET    | /api/uploads/ads/:id/:filename | Serve uploaded audio/video file |
| GET    | /health           | Liveness check |

### Create and update (multipart/form-data)

**Create** (`POST /api/ads`) and **update** (`PUT /api/ads/:id`) accept **multipart/form-data** (e.g. `FormData`), not JSON:

| Field          | Type   | Required | Description |
|----------------|--------|----------|-------------|
| `name`         | string | Yes      | Ad name |
| `text_content` | string | No       | Text media content |
| `audio`        | file   | No       | Audio file (mp3, wav, ogg, m4a, aac). Max 100 MB. |
| `video`        | file   | No       | Video file (mp4, webm, ogg, mov, avi). Max 100 MB. |

- At most **two** of text, audio, and video. Sending all three returns **400**.
- On **update**, omitting `audio` or `video` keeps the existing file; sending a new file replaces it.
- Stored paths are like `/api/uploads/ads/<adId>/audio.mp3` and `/api/uploads/ads/<adId>/video.mp4`.

### Response shape (ad object)

```json
{
  "id": "uuid",
  "name": "Summer campaign",
  "text_content": "Optional text.",
  "audio_url": "/api/uploads/ads/<id>/audio.mp3",
  "video_url": null,
  "created_at": "2025-02-12T...",
  "updated_at": "2025-02-12T..."
}
```

Use `audio_url` / `video_url` in `<audio src="...">` and `<video src="...">` (same origin or full URL as needed).

---

## Practices applied

- **MVC backend**: Routes → controllers (HTTP only) → services (business logic + Sequelize) → models. No repository layer; Sequelize is the data access.
- **File upload**: Multer for multipart; files stored under `uploads/ads/<adId>/`; DB stores only paths; static serving via `/api/uploads`.
- **Business rule in one place**: “Max 2 media types” enforced in controller (with request body + files) and in AdService/mediaValidator for consistency.
- **TypeScript**: Typed Ad model, DTOs, and request/response handling.
- **Docker**: Multi-stage builds for backend and frontend; Compose with Postgres healthcheck, backend volume for uploads, nginx proxy and 100 MB body size for uploads.
- **Cleanup**: Deleting an ad removes its row and its folder under `uploads/ads/<id>/`.
