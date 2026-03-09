from flask import Blueprint, jsonify

from ..auth import require_auth
from ..domain_service import dashboard_modules, dashboard_summary
from ..utils import read_region_month_from_query

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.get("/summary")
@require_auth
def summary():
    region, month = read_region_month_from_query()
    return jsonify(dashboard_summary(region, month))


@dashboard_bp.get("/modules")
@require_auth
def modules():
    region, month = read_region_month_from_query()
    return jsonify(dashboard_modules(region, month))
