# agents.md — Agentic Workflow Guide for FlowTask

## Overview
This file guides AI agents making autonomous changes to the FlowTask codebase.
Read this before writing any code or running any command.

## Before Making Any Change

1. **Identify which layer is affected:**
   - Data shape change → `models/task.py` + migration
   - New input field → `schemas/task.py`
   - New business rule → `services/task_service.py`
   - New endpoint → `routes/tasks.py` (call service, do not add logic here)
   - New AI behavior → `services/ai_service.py` only

2. **Check the state machine first.**
   If your change touches task status in any way, read `VALID_TRANSITIONS`
   in `task_service.py` and update it explicitly. Never derive status logic elsewhere.

3. **Write a test before marking done.**
   Every behavior change must have a corresponding test in `tests/`.

## Safe Patterns

```python
# GOOD — thin route, delegates to service
@tasks_bp.route("/<int:task_id>/status", methods=["PATCH"])
def transition_status(task_id):
    data = StatusTransitionSchema.model_validate(request.get_json(force=True) or {})
    task = task_service.transition_status(task_id, data.status)
    return jsonify(task.to_dict()), 200

# BAD — logic in route
@tasks_bp.route("/<int:task_id>/status", methods=["PATCH"])
def transition_status(task_id):
    body = request.get_json()
    task = Task.query.get(task_id)
    if task.status == "todo" and body["status"] == "done":  # ← NEVER do this
        return jsonify({"error": "invalid"}), 422
```

## Forbidden Actions

- Do NOT write directly to `task.status` outside `task_service.transition_status()`
- Do NOT call `anthropic.Anthropic()` outside `ai_service.py`
- Do NOT add `try/except` blocks in routes — let errors propagate to `errors.py`
- Do NOT hardcode any string that belongs in `.env`
- Do NOT commit `.env` — only `.env.example`

## Adding a New Feature Checklist

- [ ] Schema updated with new field (if input changes)
- [ ] Model updated (if DB shape changes)
- [ ] Service function added/updated (business logic here)
- [ ] Route added/updated (calls service only)
- [ ] Error handler added if new error type introduced
- [ ] Test written covering happy path + at least one failure case
- [ ] README updated if API surface changed

## Running Tests

```bash
cd backend
pytest tests/ -v
```

All tests must pass before considering a task complete.
