from __future__ import annotations

from flask import jsonify, render_template, request


def register_error_handlers(app) -> None:
    """Attach global error handlers for API and page requests."""

    @app.errorhandler(404)
    def handle_not_found(error):  # pylint: disable=unused-variable
        if request.path.startswith("/api/"):
            return jsonify({"success": False, "message": "Endpoint not found"}), 404
        return render_template("404.html"), 404

    @app.errorhandler(500)
    def handle_server_error(error):  # pylint: disable=unused-variable
        if request.path.startswith("/api/"):
            return jsonify({"success": False, "message": "Internal server error"}), 500
        return render_template("404.html"), 500
