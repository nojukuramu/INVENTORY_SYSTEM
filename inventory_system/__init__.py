from __future__ import annotations

from flask import Flask

from .config import Config
from .database import init_db
from .errors import register_error_handlers
from .routes import api_bp, pages_bp


def create_app(config_class: type[Config] = Config) -> Flask:
    """Application factory for the inventory system."""
    app = Flask(
        __name__,
        template_folder="../templates",
        static_folder="../static",
    )
    app.config.from_object(config_class)

    init_db(app)

    app.register_blueprint(pages_bp)
    app.register_blueprint(api_bp, url_prefix="/api")

    register_error_handlers(app)

    return app
