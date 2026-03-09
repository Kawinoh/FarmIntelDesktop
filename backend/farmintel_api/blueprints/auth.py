from flask import Blueprint, g, jsonify, request

from ..auth import require_auth
from ..storage import (
    authenticate_user,
    create_session_for_user,
    create_user,
    find_user_by_email,
    get_public_user_from_token,
    record_activity,
    remove_session,
)
from ..utils import utc_now_iso

auth_bp = Blueprint("auth", __name__)
SELF_REGISTER_ROLES = {"manager", "field-officer", "analyst"}


@auth_bp.post("/login")
def login():
    payload = request.get_json(silent=True) or {}
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if not email or not password:
        return jsonify({"message": "Email and password are required."}), 400

    user = authenticate_user(email, password)
    if not user:
        return jsonify({"message": "Invalid credentials."}), 401

    token = create_session_for_user(user)
    public_user = get_public_user_from_token(token)
    now = utc_now_iso()
    record_activity(user["id"], "login", "/api/auth/login", {"email": email})
    return (
        jsonify(
            {
                "token": token,
                "user": public_user,
                "welcomeMessage": f"Welcome {public_user['name']}. Login time {now}.",
                "serverTime": now,
            }
        ),
        200,
    )


@auth_bp.post("/register")
def register():
    payload = request.get_json(silent=True) or {}
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    role = (payload.get("role") or "field-officer").strip()

    if not name or not email or not password:
        return jsonify({"message": "name, email, and password are required."}), 400
    if role not in SELF_REGISTER_ROLES:
        return jsonify({"message": f"role must be one of: {', '.join(sorted(SELF_REGISTER_ROLES))}"}), 400
    if find_user_by_email(email):
        return jsonify({"message": "A user with this email already exists."}), 400

    created = create_user(name=name, email=email, password=password, role=role)
    auth_user = authenticate_user(email=email, password=password)
    if not auth_user:
        return jsonify({"message": "Unable to create account."}), 500

    token = create_session_for_user(auth_user)
    public_user = get_public_user_from_token(token)
    now = utc_now_iso()
    record_activity(public_user["id"], "register", "/api/auth/register", {"email": email})
    return (
        jsonify(
            {
                "token": token,
                "user": public_user,
                "welcomeMessage": f"Welcome {public_user['name']}. Account created at {now}.",
                "serverTime": now,
            }
        ),
        201,
    )


@auth_bp.get("/me")
@require_auth
def me():
    return jsonify({"user": g.current_user, "serverTime": utc_now_iso()})


@auth_bp.post("/logout")
@require_auth
def logout():
    remove_session(g.auth_token)
    record_activity(g.current_user["id"], "logout", "/api/auth/logout")
    return jsonify({"message": "Logged out successfully.", "serverTime": utc_now_iso()})
