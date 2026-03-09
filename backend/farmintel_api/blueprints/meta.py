from flask import Blueprint, jsonify

from ..schemas import schemas_catalog
from ..utils import utc_now_iso

meta_bp = Blueprint("meta", __name__)


@meta_bp.get("/health")
def health():
    return jsonify({"status": "ok", "serverTime": utc_now_iso()})


@meta_bp.get("/response-schemas")
def response_schemas():
    return jsonify(schemas_catalog())
