from flask import Blueprint, jsonify, request
from pydantic import ValidationError
from app.schemas.task import TaskCreateSchema, TaskUpdateSchema, StatusTransitionSchema
from app.models.task import TaskStatus
import app.services.task_service as task_service

tasks_bp = Blueprint("tasks", __name__)


@tasks_bp.route("", methods=["GET"])
def list_tasks():
    status_param = request.args.get("status")
    status_filter = None
    if status_param:
        try:
            status_filter = TaskStatus(status_param)
        except ValueError:
            return jsonify({"error": f"Invalid status '{status_param}'", "code": "INVALID_STATUS"}), 422

    tasks = task_service.list_tasks(status_filter)
    return jsonify([t.to_dict() for t in tasks]), 200


@tasks_bp.route("", methods=["POST"])
def create_task():
    data = TaskCreateSchema.model_validate(request.get_json(force=True) or {})
    task = task_service.create_task(data)
    return jsonify(task.to_dict()), 201


@tasks_bp.route("/<int:task_id>", methods=["GET"])
def get_task(task_id):
    task = task_service.get_task(task_id)
    return jsonify(task.to_dict()), 200


@tasks_bp.route("/<int:task_id>", methods=["PATCH"])
def update_task(task_id):
    data = TaskUpdateSchema.model_validate(request.get_json(force=True) or {})
    task = task_service.update_task(task_id, data)
    return jsonify(task.to_dict()), 200


@tasks_bp.route("/<int:task_id>/status", methods=["PATCH"])
def transition_status(task_id):
    data = StatusTransitionSchema.model_validate(request.get_json(force=True) or {})
    task = task_service.transition_status(task_id, data.status)
    return jsonify(task.to_dict()), 200


@tasks_bp.route("/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    task_service.delete_task(task_id)
    return jsonify({"message": "Task deleted"}), 200
