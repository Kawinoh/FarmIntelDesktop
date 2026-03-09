from functools import wraps

from flask import g, jsonify, request

from .storage import get_public_user_from_token, record_activity


def _extract_token() -> str | None:
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    return header.split(" ", 1)[1].strip() or None


def require_auth(view_func):
    @wraps(view_func)
    def wrapper(*args, **kwargs):
        token = _extract_token()
        if not token:
            return jsonify({"message": "Authorization token is required."}), 401

        user = get_public_user_from_token(token)
        if not user:
            return jsonify({"message": "Session expired or invalid token."}), 401

        g.current_user = user
        g.auth_token = token
        record_activity(user["id"], "request", request.path, {"method": request.method})
        return view_func(*args, **kwargs)

    return wrapper


def require_roles(*roles: str):
    role_set = set(roles)

    def decorator(view_func):
        @wraps(view_func)
        @require_auth
        def wrapper(*args, **kwargs):
            if g.current_user["role"] not in role_set:
                return jsonify({"message": "You do not have access to this resource."}), 403
            return view_func(*args, **kwargs)

        return wrapper

    return decorator
