import pytest


def create_task(client, title="Test Task", priority="medium", tags=None):
    payload = {"title": title, "priority": priority, "tags": tags or []}
    resp = client.post("/api/tasks", json=payload)
    assert resp.status_code == 201
    return resp.get_json()


# ──────────────────────────────────────────────
# CRUD
# ──────────────────────────────────────────────

def test_create_task_success(client):
    task = create_task(client, title="Build login page", tags=["frontend"])
    assert task["title"] == "Build login page"
    assert task["status"] == "todo"
    assert task["tags"] == ["frontend"]


def test_create_task_blank_title_rejected(client):
    resp = client.post("/api/tasks", json={"title": "   "})
    assert resp.status_code == 422
    data = resp.get_json()
    assert data["code"] == "VALIDATION_ERROR"


def test_create_task_missing_title_rejected(client):
    resp = client.post("/api/tasks", json={"priority": "high"})
    assert resp.status_code == 422


def test_get_task(client):
    task = create_task(client)
    resp = client.get(f"/api/tasks/{task['id']}")
    assert resp.status_code == 200
    assert resp.get_json()["id"] == task["id"]


def test_get_nonexistent_task(client):
    resp = client.get("/api/tasks/99999")
    assert resp.status_code == 404
    assert resp.get_json()["code"] == "TASK_NOT_FOUND"


def test_list_tasks(client):
    create_task(client, title="Task A")
    create_task(client, title="Task B")
    resp = client.get("/api/tasks")
    assert resp.status_code == 200
    assert len(resp.get_json()) == 2


def test_list_tasks_filter_by_status(client):
    task = create_task(client, title="Task A")
    create_task(client, title="Task B")
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})

    resp = client.get("/api/tasks?status=in_progress")
    assert resp.status_code == 200
    results = resp.get_json()
    assert len(results) == 1
    assert results[0]["status"] == "in_progress"


def test_list_tasks_invalid_status_filter(client):
    resp = client.get("/api/tasks?status=flying")
    assert resp.status_code == 422


def test_update_task(client):
    task = create_task(client)
    resp = client.patch(f"/api/tasks/{task['id']}", json={"title": "Updated Title", "priority": "high"})
    assert resp.status_code == 200
    assert resp.get_json()["title"] == "Updated Title"
    assert resp.get_json()["priority"] == "high"


def test_delete_task(client):
    task = create_task(client)
    resp = client.delete(f"/api/tasks/{task['id']}")
    assert resp.status_code == 200

    resp = client.get(f"/api/tasks/{task['id']}")
    assert resp.status_code == 404


# ──────────────────────────────────────────────
# STATE MACHINE — Valid Transitions
# ──────────────────────────────────────────────

def test_transition_todo_to_in_progress(client):
    task = create_task(client)
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})
    assert resp.status_code == 200
    assert resp.get_json()["status"] == "in_progress"


def test_transition_in_progress_to_done(client):
    task = create_task(client)
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "done"})
    assert resp.status_code == 200
    assert resp.get_json()["status"] == "done"


def test_transition_todo_to_cancelled(client):
    task = create_task(client)
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "cancelled"})
    assert resp.status_code == 200
    assert resp.get_json()["status"] == "cancelled"


def test_transition_in_progress_to_cancelled(client):
    task = create_task(client)
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "cancelled"})
    assert resp.status_code == 200
    assert resp.get_json()["status"] == "cancelled"


# ──────────────────────────────────────────────
# STATE MACHINE — Invalid Transitions (must be rejected)
# ──────────────────────────────────────────────

def test_transition_todo_to_done_rejected(client):
    task = create_task(client)
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "done"})
    assert resp.status_code == 422
    assert resp.get_json()["code"] == "INVALID_TRANSITION"


def test_transition_done_to_todo_rejected(client):
    task = create_task(client)
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "done"})
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "todo"})
    assert resp.status_code == 422
    assert resp.get_json()["code"] == "INVALID_TRANSITION"


def test_transition_done_to_in_progress_rejected(client):
    task = create_task(client)
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "done"})
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})
    assert resp.status_code == 422


def test_transition_done_to_cancelled_rejected(client):
    task = create_task(client)
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "done"})
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "cancelled"})
    assert resp.status_code == 422


def test_transition_cancelled_to_todo_rejected(client):
    task = create_task(client)
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "cancelled"})
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "todo"})
    assert resp.status_code == 422


def test_transition_cancelled_to_in_progress_rejected(client):
    task = create_task(client)
    client.patch(f"/api/tasks/{task['id']}/status", json={"status": "cancelled"})
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "in_progress"})
    assert resp.status_code == 422


def test_transition_invalid_status_value_rejected(client):
    task = create_task(client)
    resp = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "flying"})
    assert resp.status_code == 422
