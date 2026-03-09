from flask import Blueprint, jsonify

from ..auth import require_auth
from ..domain_service import weather_alerts
from ..utils import read_region_month_from_query

weather_bp = Blueprint("weather", __name__)


@weather_bp.get("/alerts")
@require_auth
def alerts():
    region, month = read_region_month_from_query()
    return jsonify(weather_alerts(region, month))
