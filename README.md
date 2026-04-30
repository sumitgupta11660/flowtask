# FlowTask

A minimal task tracker with a strict status state machine.

**Stack:** Python + Flask · React + Vite · PostgreSQL (Supabase) · Groq API (llama-3.3-70b-versatile)

---

## Quick Start

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Fill in DATABASE_URL and GROQ_API_KEY

python run.py
# → http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Tests

```bash
cd backend
pytest tests/ -v
```

---

## Architecture

```
flowtask/
├── backend/
│   ├── app/
│   │   ├── models/      # SQLAlchemy ORM — data shape only
│   │   ├── schemas/     # Pydantic — input validation at boundary
│   │   ├── services/    # Business logic (state machine lives here)
│   │   ├── routes/      # Thin Flask blueprints — parse, call, return
│   │   └── errors.py    # Centralized error handlers
│   └── tests/           # Pytest — CRUD + all state transitions
└── frontend/
    └── src/
        ├── api/         # Axios client — one file, all calls
        ├── components/  # Stateless UI pieces
        └── pages/       # Board — orchestrates state and calls
```

---

## Key Technical Decisions

### 1. State Machine in One Place

Task status follows a strict one-way flow:

```
todo → in_progress → done
todo → cancelled
in_progress → cancelled
done        → [terminal]
cancelled   → [terminal]
```

`VALID_TRANSITIONS` dict in `task_service.py` is the single source of truth.
`validate_transition()` is called before every status write.
Routes cannot bypass it — they only call `task_service.transition_status()`.

**Why:** Prevents invalid states at the service layer regardless of how the API is called.

### 2. Validation at the Boundary

Every external input passes through a Pydantic schema before reaching any service.
Routes call `Schema.model_validate(request.get_json())` — nothing raw reaches business logic.

**Why:** Catches type errors, missing fields, and blank strings at the earliest possible point,
giving consistent, structured error responses.

### 3. Services Own Logic, Routes Own HTTP

Routes do three things: parse input, call a service, return JSON.
No if/else business logic lives in a route handler.

**Why:** New endpoints can reuse service functions without duplicating logic.
Changing a business rule means editing one file.

### 4. AI is Advisory and Isolated

The Groq API call (model: `llama-3.3-70b-versatile`) lives entirely in `ai_service.py`.
The `/api/ai/suggest` endpoint returns `{ priority, tags, summary }` — it never writes to the database.
The user reviews and applies the suggestion via the form.

**Why:** AI output is non-deterministic. Keeping it advisory prevents AI hallucinations
from corrupting task state. Isolation means the AI feature can be swapped or disabled
without touching any other file. Groq is used for its free tier and low latency.

### 5. Centralized Error Handling

`errors.py` registers Flask error handlers for `TaskNotFoundError`,
`InvalidTransitionError`, `ValidationError`, and HTTP 404/405/500.
All error responses share the same shape: `{ error, code, ...details }`.

**Why:** Callers get predictable, parseable errors. Adding a new error type
is one registration, not a change spread across all routes.

### 6. Soft Delete

Tasks are never physically removed. `is_deleted=True` hides them from all queries.

**Why:** Audit trail, and it avoids foreign key complications if relations are added later.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (optional `?status=todo`) |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get task |
| PATCH | `/api/tasks/:id` | Update title/description/priority/tags |
| PATCH | `/api/tasks/:id/status` | Transition status (state machine enforced) |
| DELETE | `/api/tasks/:id` | Soft delete |
| POST | `/api/ai/suggest` | AI priority + tag suggestion |

---

## Trade-offs and Known Weaknesses

**No authentication.** All tasks are global. Adding auth would require a `user_id` FK
on `Task`, a JWT middleware, and scoped queries in `task_service`. Designed to be
addable without restructuring.

**SQLite not used.** Supabase PostgreSQL was chosen for familiarity. For a local-only
demo, SQLite would remove the Supabase dependency.

**AI latency.** The `/api/ai/suggest` call is synchronous and blocks for ~1–2s.
A production version would stream the response or queue it.

**No pagination.** `list_tasks()` returns all non-deleted tasks. At scale,
add `limit`/`offset` params to the service and route without changing business logic.

**Frontend has no optimistic updates.** Every action re-fetches from the server.
Simpler to reason about correctness; slower to feel snappy at scale.

---

## AI Guidance Files

`backend/claude.md` — explicit constraints for any AI agent working on this codebase:
- State machine must not be bypassed
- Validation must happen at the boundary
- Business logic belongs in services only
- Error handling is centralized
- AI feature stays isolated and advisory
- No hardcoded secrets
- Tests required for every state transition

---

## Extension Approach

| Feature | Where to change |
|---------|----------------|
| Add due dates | `Task` model + `TaskCreateSchema` + `TaskUpdateSchema` |
| Add user auth | JWT middleware + `user_id` FK + filter in `list_tasks()` |
| Add comments | New `Comment` model + service + routes (zero task_service changes) |
| Reorder tasks | Add `position` int to `Task`, expose PATCH endpoint |
| Real-time updates | Add WebSocket layer on top of existing REST routes |
