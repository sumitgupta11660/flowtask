import os
import json
from groq import Groq


def get_task_suggestion(title: str, description: str | None) -> dict:
    """
    Calls Groq API (llama-3.3-70b-versatile) to suggest priority and tags for a task.
    Returns advisory data only — never mutates DB state.
    """
    api_key = os.environ.get("GROQ_API_KEY", "")
    client = Groq(api_key=api_key)

    user_content = f"Task title: {title}"
    if description:
        user_content += f"\nTask description: {description}"

    prompt = f"""You are a task management assistant. Analyze the task below and respond ONLY with a valid JSON object.
No explanation, no markdown, no extra text — just the raw JSON.

{user_content}

Respond with exactly this structure:
{{
  "priority": "low" | "medium" | "high",
  "tags": ["tag1", "tag2"],
  "summary": "one sentence description of what this task involves"
}}

Rules:
- priority must be one of: low, medium, high
- tags must be 1-4 short lowercase strings relevant to the task
- summary must be one clear, concise sentence
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        max_tokens=256,
        temperature=0.3,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = response.choices[0].message.content.strip()

    # Strip markdown code fences if model wraps response
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    try:
        suggestion = json.loads(raw)
    except json.JSONDecodeError:
        suggestion = {
            "priority": "medium",
            "tags": [],
            "summary": "Could not parse AI suggestion.",
        }

    # Sanitize: ensure expected keys exist with safe defaults
    return {
        "priority": suggestion.get("priority", "medium"),
        "tags": suggestion.get("tags", [])[:4],
        "summary": suggestion.get("summary", ""),
    }
