# claude.md — AI Guidance for FlowTask Backend

## Project Context
FlowTask is a minimal task tracker with a strict status state machine.
Backend: Python + Flask + SQLAlchemy + Pydantic + PostgreSQL (Supabase).

## Constraints for AI Agents

### 1. State Machine is Sacred
Tasks follow a strict one-way status flow:
  todo → in_progress → done
  todo → cancelled
  in_progress → cancelled
  done → [TERMINAL — no transitions allowed]
  cancelled → [TERMINAL — no transitions allowed]

NEVER generate code that bypasses `task_service.validate_transition()`.
NEVER allow direct DB writes to `status` column outside `task_service.py`.

### 2. Validation at the Boundary
All external input MUST be validated via Pydantic schemas before reaching services or models.
NEVER pass raw `request.json` to a service function.
NEVER skip schema validation "for convenience."

### 3. Business Logic Lives in Services Only
Routes are thin. They parse input, call a service, return a response.
NEVER put if/else business logic inside a route handler.
NEVER duplicate logic across routes.

### 4. Error Handling is Centralized
All errors must flow through `errors.py` handlers.
NEVER use bare `except:` or swallow exceptions silently.
ALWAYS return structured JSON errors: `{ "error": "...", "code": "..." }`.

### 5. AI Feature is Isolated
The Groq API integration lives ONLY in `ai_service.py`.
NEVER call the Groq API from routes or task_service.
AI suggestions are advisory only — they NEVER mutate DB state directly.

### 6. No Clever Code
Prefer readable over clever. If a solution requires a comment to explain,
simplify the solution instead.
Avoid lambdas, list comprehensions, or chained calls more than 2 levels deep.

### 7. Tests Must Cover State Machine
Every valid and invalid transition must have a test.
NEVER mark a feature complete without a corresponding test.

### 8. Environment Secrets
NEVER hardcode API keys, DB URLs, or secrets.
ALL secrets come from environment variables via `config.py`.
