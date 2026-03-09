from flask import Blueprint, jsonify

from ..auth import require_auth
from ..domain_service import build_kenya_advice
from ..utils import read_region_month_from_query

kenya_bp = Blueprint("kenya", __name__)


@kenya_bp.get("/advice")
@require_auth
def advice():
    region, month = read_region_month_from_query()
    return jsonify(build_kenya_advice(region, month))
