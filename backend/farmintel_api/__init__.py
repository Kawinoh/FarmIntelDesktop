import os
from pathlib import Path

from flask import Flask

from .blueprints.admin import admin_bp
from .blueprints.ai import ai_bp
from .blueprints.auth import auth_bp
from .blueprints.dashboard import dashboard_bp
from .blueprints.farm import farm_bp
from .blueprints.kenya import kenya_bp
from .blueprints.market import market_bp
from .blueprints.meta import meta_bp
from .blueprints.recommendations import recommendations_bp
from .blueprints.reports import reports_bp
from .blueprints.weather import weather_bp
from .storage import ensure_admin_user, init_store


def create_app() -> Flask:
    app = Flask(__name__)

    base_dir = Path(__file__).resolve().parent.parent
    data_file = base_dir / "data" / "store.json"
    app.config.update(
        {
            "JSON_SORT_KEYS": False,
            "DATA_FILE": str(data_file),
            "ADMIN_EMAIL": "admin@farmintel.co.ke",
            "ADMIN_PASSWORD": "FarmIntelAdmin@2026",
            "ADMIN_NAME": "System Administrator",
            "PEST_MODEL_HOOK_URL": os.getenv("PEST_MODEL_HOOK_URL", "").strip(),
            "PEST_MODEL_HOOK_MODULE": os.getenv("PEST_MODEL_HOOK_MODULE", "").strip(),
        }
    )

    init_store(app.config["DATA_FILE"])
    ensure_admin_user(
        email=app.config["ADMIN_EMAIL"],
        password=app.config["ADMIN_PASSWORD"],
        full_name=app.config["ADMIN_NAME"],
    )

    api_prefix = "/api"
    app.register_blueprint(meta_bp, url_prefix=f"{api_prefix}/meta")
    app.register_blueprint(auth_bp, url_prefix=f"{api_prefix}/auth")
    app.register_blueprint(dashboard_bp, url_prefix=f"{api_prefix}/dashboard")
    app.register_blueprint(market_bp, url_prefix=f"{api_prefix}/market")
    app.register_blueprint(recommendations_bp, url_prefix=f"{api_prefix}/recommendations")
    app.register_blueprint(weather_bp, url_prefix=f"{api_prefix}/weather")
    app.register_blueprint(reports_bp, url_prefix=f"{api_prefix}/reports")
    app.register_blueprint(ai_bp, url_prefix=f"{api_prefix}/ai")
    app.register_blueprint(kenya_bp, url_prefix=f"{api_prefix}/kenya")
    app.register_blueprint(farm_bp, url_prefix=f"{api_prefix}/farm")
    app.register_blueprint(admin_bp, url_prefix=f"{api_prefix}/admin")

    @app.after_request
    def add_cors_headers(response):  # type: ignore[override]
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
        return response

    @app.route("/api")
    def api_root():
        return {"name": "FarmIntel API", "status": "running"}

    return app
