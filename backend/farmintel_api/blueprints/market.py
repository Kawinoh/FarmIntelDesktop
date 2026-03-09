from flask import Blueprint, jsonify, request

from ..auth import require_auth
from ..domain_service import market_prices, market_trends
from ..utils import resolve_region

market_bp = Blueprint("market", __name__)


@market_bp.get("/prices")
@require_auth
def prices():
    region = resolve_region(request.args.get("location") or request.args.get("region"))
    sort_by = (request.args.get("sortBy") or "crop_asc").strip()
    return jsonify(market_prices(region, sort_by=sort_by))


@market_bp.get("/trends")
@require_auth
def trends():
    region = resolve_region(request.args.get("location") or request.args.get("region"))
    sort_by = (request.args.get("sortBy") or "trend_desc").strip()
    return jsonify(market_trends(region, sort_by=sort_by))
