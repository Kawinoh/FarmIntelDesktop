from flask import Blueprint, g, jsonify, request

from ..auth import require_auth
from ..domain_service import farm_activities, farm_overview, national_activities
from ..storage import (
    create_crop_record,
    create_expense_record,
    create_farm_registration,
    create_field_plot,
    create_harvest_record,
    create_input_usage_record,
    create_planting_schedule,
    list_crop_records,
    list_expense_records,
    list_farm_registrations,
    list_field_plots,
    list_harvest_records,
    list_input_usage_records,
    list_planting_schedules,
    record_activity,
)
from ..utils import read_region_month_from_query

farm_bp = Blueprint("farm", __name__)


def _required(payload: dict, required_keys: list[str]) -> str | None:
    missing = [key for key in required_keys if not str(payload.get(key, "")).strip()]
    if missing:
        return f"Missing required fields: {', '.join(missing)}"
    return None


@farm_bp.get("/overview")
@require_auth
def overview():
    return jsonify(farm_overview())


@farm_bp.get("/activities")
@require_auth
def activities():
    region, month = read_region_month_from_query()
    return jsonify(farm_activities(region, month))


@farm_bp.get("/activities/national")
@require_auth
def national():
    return jsonify(national_activities())


@farm_bp.get("/registrations")
@require_auth
def registrations():
    return jsonify(list_farm_registrations(g.current_user["id"]))


@farm_bp.post("/registrations")
@require_auth
def add_registration():
    payload = request.get_json(silent=True) or {}
    message = _required(payload, ["farmName", "location", "farmSize", "soilType", "irrigationType"])
    if message:
        return jsonify({"message": message}), 400
    row = create_farm_registration(g.current_user["id"], payload)
    record_activity(g.current_user["id"], "farm_registration_create", "/api/farm/registrations", {"farmId": row["id"]})
    return jsonify(row), 201


@farm_bp.get("/fields")
@require_auth
def fields():
    return jsonify(list_field_plots(g.current_user["id"]))


@farm_bp.post("/fields")
@require_auth
def add_field():
    payload = request.get_json(silent=True) or {}
    message = _required(payload, ["fieldName", "fieldSize", "soilType"])
    if message:
        return jsonify({"message": message}), 400
    row = create_field_plot(g.current_user["id"], payload)
    record_activity(g.current_user["id"], "field_create", "/api/farm/fields", {"fieldId": row["id"]})
    return jsonify(row), 201


@farm_bp.get("/crops")
@require_auth
def crops():
    return jsonify(list_crop_records(g.current_user["id"]))


@farm_bp.post("/crops")
@require_auth
def add_crop():
    payload = request.get_json(silent=True) or {}
    message = _required(payload, ["cropName", "plantingDate", "expectedHarvestDate", "fieldName"])
    if message:
        return jsonify({"message": message}), 400
    row = create_crop_record(g.current_user["id"], payload)
    record_activity(g.current_user["id"], "crop_record_create", "/api/farm/crops", {"cropRecordId": row["id"]})
    return jsonify(row), 201


@farm_bp.get("/planting-schedules")
@require_auth
def planting_schedules():
    return jsonify(list_planting_schedules(g.current_user["id"]))


@farm_bp.post("/planting-schedules")
@require_auth
def add_planting_schedule():
    payload = request.get_json(silent=True) or {}
    message = _required(payload, ["cropName", "fieldName", "plantingDate", "seedQuantity"])
    if message:
        return jsonify({"message": message}), 400
    row = create_planting_schedule(g.current_user["id"], payload)
    record_activity(g.current_user["id"], "planting_schedule_create", "/api/farm/planting-schedules", {"plantingId": row["id"]})
    return jsonify(row), 201


@farm_bp.get("/harvest-records")
@require_auth
def harvest_records():
    return jsonify(list_harvest_records(g.current_user["id"]))


@farm_bp.post("/harvest-records")
@require_auth
def add_harvest_record():
    payload = request.get_json(silent=True) or {}
    message = _required(payload, ["cropName", "quantityHarvested", "harvestDate", "fieldName"])
    if message:
        return jsonify({"message": message}), 400
    row = create_harvest_record(g.current_user["id"], payload)
    record_activity(g.current_user["id"], "harvest_record_create", "/api/farm/harvest-records", {"harvestId": row["id"]})
    return jsonify(row), 201


@farm_bp.get("/expenses")
@require_auth
def expenses():
    return jsonify(list_expense_records(g.current_user["id"]))


@farm_bp.post("/expenses")
@require_auth
def add_expense():
    payload = request.get_json(silent=True) or {}
    message = _required(payload, ["expenseType", "amount", "date"])
    if message:
        return jsonify({"message": message}), 400
    row = create_expense_record(g.current_user["id"], payload)
    record_activity(g.current_user["id"], "expense_record_create", "/api/farm/expenses", {"expenseId": row["id"]})
    return jsonify(row), 201


@farm_bp.get("/input-usage")
@require_auth
def input_usage():
    return jsonify(list_input_usage_records(g.current_user["id"]))


@farm_bp.post("/input-usage")
@require_auth
def add_input_usage():
    payload = request.get_json(silent=True) or {}
    message = _required(payload, ["inputType", "inputName", "quantity", "date"])
    if message:
        return jsonify({"message": message}), 400
    row = create_input_usage_record(g.current_user["id"], payload)
    record_activity(g.current_user["id"], "input_usage_create", "/api/farm/input-usage", {"inputId": row["id"]})
    return jsonify(row), 201
