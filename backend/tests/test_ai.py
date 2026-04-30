import pytest
from unittest.mock import patch, MagicMock


def mock_groq_response(text):
    mock_message = MagicMock()
    mock_message.content = text
    mock_choice = MagicMock()
    mock_choice.message.content = text
    mock_response = MagicMock()
    mock_response.choices = [mock_choice]
    return mock_response


# ──────────────────────────────────────────────
# AI Suggest Endpoint
# ──────────────────────────────────────────────

def test_ai_suggest_returns_valid_structure(client):
    mock_response = mock_groq_response(
        '{"priority": "high", "tags": ["backend", "auth"], "summary": "Implement JWT login flow."}'
    )
    with patch("app.services.ai_service.Groq") as MockClient:
        MockClient.return_value.chat.completions.create.return_value = mock_response
        resp = client.post("/api/ai/suggest", json={"title": "Build auth system"})

    assert resp.status_code == 200
    data = resp.get_json()
    assert data["priority"] in ("low", "medium", "high")
    assert isinstance(data["tags"], list)
    assert isinstance(data["summary"], str)


def test_ai_suggest_blank_title_rejected(client):
    resp = client.post("/api/ai/suggest", json={"title": "  "})
    assert resp.status_code == 422


def test_ai_suggest_missing_title_rejected(client):
    resp = client.post("/api/ai/suggest", json={})
    assert resp.status_code == 422


def test_ai_suggest_handles_malformed_ai_response(client):
    mock_response = mock_groq_response("I cannot help with that.")
    with patch("app.services.ai_service.Groq") as MockClient:
        MockClient.return_value.chat.completions.create.return_value = mock_response
        resp = client.post("/api/ai/suggest", json={"title": "Some task"})

    assert resp.status_code == 200
    data = resp.get_json()
    # Fallback defaults should be returned, not a 500
    assert data["priority"] == "medium"
    assert data["tags"] == []


def test_ai_suggest_caps_tags_at_four(client):
    mock_response = mock_groq_response(
        '{"priority": "low", "tags": ["a","b","c","d","e","f"], "summary": "Too many tags."}'
    )
    with patch("app.services.ai_service.Groq") as MockClient:
        MockClient.return_value.chat.completions.create.return_value = mock_response
        resp = client.post("/api/ai/suggest", json={"title": "Tag heavy task"})

    assert resp.status_code == 200
    assert len(resp.get_json()["tags"]) <= 4
