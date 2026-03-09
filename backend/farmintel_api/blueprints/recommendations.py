from flask import Blueprint, jsonify

from ..auth import require_auth
from ..domain_service import build_kenya_advice
from ..utils import read_region_month_from_query

recommendations_bp = Blueprint("recommendations", __name__)


@recommendations_bp.get("/crops")
@require_auth
def crops():
    region, month = read_region_month_from_query()
    return jsonify(build_kenya_advice(region, month)["crops"])
