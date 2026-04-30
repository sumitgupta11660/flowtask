from flask import jsonify
from pydantic import ValidationError
from app.services.task_service import InvalidTransitionError, TaskNotFoundError


def register_error_handlers(app):

    @app.errorhandler(TaskNotFoundError)
    def handle_not_found(error):
        return jsonify({"error": str(error), "code": "TASK_NOT_FOUND"}), 404

    @app.errorhandler(InvalidTransitionError)
    def handle_invalid_transition(error):
        return jsonify({
            "error": str(error),
            "code": "INVALID_TRANSITION",
            "from": error.from_status,
            "to": error.to_status,
        }), 422

    @app.errorhandler(ValidationError)
    def handle_validation_error(error):
        readable_errors = [
            {"field": ".".join(str(loc) for loc in e["loc"]), "message": e["msg"]}
            for e in error.errors()
        ]
        return jsonify({"error": "Validation failed", "code": "VALIDATION_ERROR", "details": readable_errors}), 422

    @app.errorhandler(404)
    def handle_404(error):
        return jsonify({"error": "Route not found", "code": "NOT_FOUND"}), 404

    @app.errorhandler(405)
    def handle_405(error):
        return jsonify({"error": "Method not allowed", "code": "METHOD_NOT_ALLOWED"}), 405

    @app.errorhandler(500)
    def handle_500(error):
        return jsonify({"error": "Internal server error", "code": "SERVER_ERROR"}), 500
