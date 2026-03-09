from flask import Blueprint, g, jsonify, request

from ..auth import require_roles
from ..storage import (
    create_user,
    delete_user,
    list_pest_upload_audits,
    list_user_activities,
    list_users,
    record_activity,
    user_exists,
)
from ..utils import utc_now_iso

admin_bp = Blueprint("admin", __name__)
ALLOWED_ROLES = {"admin", "manager", "field-officer", "analyst"}


@admin_bp.get("/users")
@require_roles("admin")
def users():
    status_filter = (request.args.get("status") or "").strip().lower()
    rows = list_users()
    if status_filter in {"online", "offline"}:
        rows = [row for row in rows if row["status"] == status_filter]
    return jsonify(rows)


@admin_bp.post("/users")
@require_roles("admin")
def add_user():
    payload = request.get_json(silent=True) or {}
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    role = (payload.get("role") or "").strip()

    if not name or not email or not password or not role:
        return jsonify({"message": "name, email, password, and role are required."}), 400
    if role not in ALLOWED_ROLES:
        return jsonify({"message": f"role must be one of: {', '.join(sorted(ALLOWED_ROLES))}"}), 400

    try:
        created = create_user(name=name, email=email, password=password, role=role)
    except ValueError as exc:
        return jsonify({"message": str(exc)}), 400

    record_activity(
        g.current_user["id"],
        "admin_create_user",
        "/api/admin/users",
        {"createdUserId": created["id"], "createdUserEmail": created["email"]},
    )
    return jsonify({"user": created, "serverTime": utc_now_iso()}), 201


@admin_bp.delete("/users/<user_id>")
@require_roles("admin")
def remove_user(user_id: str):
    if g.current_user["id"] == user_id:
        return jsonify({"message": "You cannot delete the active admin session user."}), 400
    if not user_exists(user_id):
        return jsonify({"message": "User not found."}), 404

    deleted = delete_user(user_id)
    if not deleted:
        return jsonify({"message": "User not found."}), 404

    record_activity(
        g.current_user["id"],
        "admin_delete_user",
        f"/api/admin/users/{user_id}",
        {"deletedUserId": user_id},
    )
    return jsonify({"message": "User deleted successfully.", "serverTime": utc_now_iso()})


@admin_bp.get("/users/<user_id>/activities")
@require_roles("admin")
def activities(user_id: str):
    if not user_exists(user_id):
        return jsonify({"message": "User not found."}), 404

    try:
        limit = int(request.args.get("limit", "200"))
    except ValueError:
        limit = 200
    limit = max(1, min(limit, 1000))
    return jsonify(list_user_activities(user_id=user_id, limit=limit))


@admin_bp.get("/activities")
@require_roles("admin")
def all_activities():
    try:
        limit = int(request.args.get("limit", "300"))
    except ValueError:
        limit = 300
    limit = max(1, min(limit, 1000))
    return jsonify(list_user_activities(limit=limit))


@admin_bp.get("/pest-audits")
@require_roles("admin")
def pest_audits():
    try:
        limit = int(request.args.get("limit", "300"))
    except ValueError:
        limit = 300
    limit = max(1, min(limit, 1000))
    return jsonify(list_pest_upload_audits(limit=limit))
