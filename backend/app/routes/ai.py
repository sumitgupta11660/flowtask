from flask import Blueprint, jsonify, request
from app.schemas.task import AISuggestSchema
from app.services.ai_service import get_task_suggestion

ai_bp = Blueprint("ai", __name__)


@ai_bp.route("/suggest", methods=["POST"])
def suggest():
    data = AISuggestSchema.model_validate(request.get_json(force=True) or {})
    suggestion = get_task_suggestion(data.title, data.description)
    return jsonify(suggestion), 200
