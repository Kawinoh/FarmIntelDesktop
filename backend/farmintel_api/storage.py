import json
import secrets
from hashlib import sha256
from datetime import UTC, datetime
from pathlib import Path
from threading import RLock
from typing import Any

from werkzeug.security import check_password_hash, generate_password_hash


_STORE_LOCK = RLock()
_STORE_FILE: Path | None = None
ACTIVE_WINDOW_SECONDS = 5 * 60


def _now_iso() -> str:
    return datetime.now(UTC).isoformat()


def _default_store() -> dict[str, Any]:
    return {
        "users": [],
        "sessions": {},
        "activities": [],
        "report_financials": {},
        "pest_upload_audits": [],
        "farm_registrations": [],
        "field_plots": [],
        "crop_records": [],
        "planting_schedules": [],
        "harvest_records": [],
        "expense_records": [],
        "input_usage_records": [],
        "next_ids": {
            "user": 1,
            "activity": 1,
            "audit": 1,
            "farm": 1,
            "field": 1,
            "crop": 1,
            "planting": 1,
            "harvest": 1,
            "expense": 1,
            "input": 1,
        },
    }


def _ensure_store_shape(store: dict[str, Any]) -> tuple[dict[str, Any], bool]:
    changed = False
    defaults = _default_store()
    for key, default_value in defaults.items():
        if key not in store:
            store[key] = default_value
            changed = True

    for id_key, id_default in defaults["next_ids"].items():
        if id_key not in store["next_ids"]:
            store["next_ids"][id_key] = id_default
            changed = True

    return store, changed


def init_store(file_path: str) -> None:
    global _STORE_FILE
    _STORE_FILE = Path(file_path)
    _STORE_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not _STORE_FILE.exists():
        _write_store(_default_store())


def _read_store() -> dict[str, Any]:
    if _STORE_FILE is None:
        raise RuntimeError("Store is not initialized.")
    with _STORE_LOCK:
        if not _STORE_FILE.exists():
            _write_store(_default_store())
        store = json.loads(_STORE_FILE.read_text(encoding="utf-8"))
        store, changed = _ensure_store_shape(store)
        if changed:
            _write_store(store)
        return store


def _write_store(data: dict[str, Any]) -> None:
    if _STORE_FILE is None:
        raise RuntimeError("Store is not initialized.")
    with _STORE_LOCK:
        _STORE_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")


def ensure_admin_user(email: str, password: str, full_name: str = "System Administrator") -> None:
    store = _read_store()
    existing = next((user for user in store["users"] if user["email"].lower() == email.lower()), None)
    if existing:
        return

    now = _now_iso()
    user_id = str(store["next_ids"]["user"])
    store["next_ids"]["user"] += 1
    store["users"].append(
        {
            "id": user_id,
            "name": full_name,
            "email": email,
            "password_hash": generate_password_hash(password),
            "role": "admin",
            "is_active": True,
            "created_at": now,
            "last_seen": now,
        }
    )
    _write_store(store)


def _public_user_payload(user: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "isActive": user.get("is_active", True),
        "createdAt": user.get("created_at"),
        "lastSeen": user.get("last_seen"),
    }


def _is_online(last_seen: str | None) -> bool:
    return _is_within_active_window(last_seen)


def _is_within_active_window(last_seen: str | None) -> bool:
    if not last_seen:
        return False
    try:
        parsed = datetime.fromisoformat(last_seen)
    except ValueError:
        return False
    return (datetime.now(UTC) - parsed.astimezone(UTC)).total_seconds() <= ACTIVE_WINDOW_SECONDS


def create_session_for_user(user: dict[str, Any]) -> str:
    store = _read_store()
    token = secrets.token_urlsafe(36)
    now = _now_iso()
    store["sessions"][token] = {"user_id": user["id"], "created_at": now, "last_seen": now}
    for item in store["users"]:
        if item["id"] == user["id"]:
            item["last_seen"] = now
            break
    _write_store(store)
    return token


def remove_session(token: str) -> None:
    store = _read_store()
    store["sessions"].pop(token, None)
    _write_store(store)


def authenticate_user(email: str, password: str) -> dict[str, Any] | None:
    store = _read_store()
    user = next((item for item in store["users"] if item["email"].lower() == email.lower()), None)
    if not user or not user.get("is_active", True):
        return None
    if not check_password_hash(user["password_hash"], password):
        return None
    return user


def get_user_from_token(token: str) -> dict[str, Any] | None:
    store = _read_store()
    session = store["sessions"].get(token)
    if not session:
        return None
    session_last_seen = session.get("last_seen") or session.get("created_at")
    if not _is_within_active_window(session_last_seen):
        store["sessions"].pop(token, None)
        _write_store(store)
        return None
    user = next((item for item in store["users"] if item["id"] == session["user_id"]), None)
    if not user or not user.get("is_active", True):
        return None

    now = _now_iso()
    session["last_seen"] = now
    user["last_seen"] = now
    _write_store(store)
    return user


def get_public_user_from_token(token: str) -> dict[str, Any] | None:
    user = get_user_from_token(token)
    if not user:
        return None
    payload = _public_user_payload(user)
    payload["status"] = "online" if _is_online(payload["lastSeen"]) else "offline"
    return payload


def record_activity(user_id: str, action: str, path: str, metadata: dict[str, Any] | None = None) -> dict[str, Any]:
    store = _read_store()
    now = _now_iso()
    activity_id = str(store["next_ids"]["activity"])
    store["next_ids"]["activity"] += 1
    entry = {
        "id": activity_id,
        "userId": user_id,
        "action": action,
        "path": path,
        "timestamp": now,
        "metadata": metadata or {},
    }
    store["activities"].append(entry)

    # Keep activity log bounded for local/offline usage.
    max_records = 5000
    if len(store["activities"]) > max_records:
        store["activities"] = store["activities"][-max_records:]

    for user in store["users"]:
        if user["id"] == user_id:
            user["last_seen"] = now
            break
    _write_store(store)
    return entry


def list_users() -> list[dict[str, Any]]:
    store = _read_store()
    payload = []
    for user in store["users"]:
        row = _public_user_payload(user)
        row["status"] = "online" if _is_online(user.get("last_seen")) else "offline"
        payload.append(row)
    payload.sort(key=lambda item: item["name"].lower())
    return payload


def create_user(name: str, email: str, password: str, role: str) -> dict[str, Any]:
    store = _read_store()
    duplicate = next((item for item in store["users"] if item["email"].lower() == email.lower()), None)
    if duplicate:
        raise ValueError("A user with this email already exists.")

    now = _now_iso()
    user_id = str(store["next_ids"]["user"])
    store["next_ids"]["user"] += 1
    user = {
        "id": user_id,
        "name": name.strip(),
        "email": email.strip().lower(),
        "password_hash": generate_password_hash(password),
        "role": role.strip(),
        "is_active": True,
        "created_at": now,
        "last_seen": None,
    }
    store["users"].append(user)
    _write_store(store)
    row = _public_user_payload(user)
    row["status"] = "offline"
    return row


def find_user_by_email(email: str) -> dict[str, Any] | None:
    store = _read_store()
    return next((item for item in store["users"] if item["email"].lower() == email.lower()), None)


def delete_user(user_id: str) -> bool:
    store = _read_store()
    index = next((i for i, item in enumerate(store["users"]) if item["id"] == user_id), None)
    if index is None:
        return False
    store["users"].pop(index)

    tokens_to_remove = [token for token, session in store["sessions"].items() if session["user_id"] == user_id]
    for token in tokens_to_remove:
        store["sessions"].pop(token, None)

    store["activities"] = [entry for entry in store["activities"] if entry["userId"] != user_id]
    _write_store(store)
    return True


def user_exists(user_id: str) -> bool:
    store = _read_store()
    return any(item["id"] == user_id for item in store["users"])


def list_user_activities(user_id: str | None = None, limit: int = 200) -> list[dict[str, Any]]:
    store = _read_store()
    rows = store["activities"]
    if user_id:
        rows = [entry for entry in rows if entry["userId"] == user_id]
    rows = list(reversed(rows))
    return rows[:limit]


def _append_entity(collection_key: str, id_key: str, payload: dict[str, Any]) -> dict[str, Any]:
    store = _read_store()
    now = _now_iso()
    item_id = str(store["next_ids"][id_key])
    store["next_ids"][id_key] += 1
    row = {"id": item_id, "createdAt": now, **payload}
    store[collection_key].append(row)
    _write_store(store)
    return row


def _list_entities_for_user(collection_key: str, user_id: str) -> list[dict[str, Any]]:
    store = _read_store()
    rows = [item for item in store[collection_key] if item.get("userId") == user_id]
    rows.sort(key=lambda item: item.get("createdAt", ""), reverse=True)
    return rows


def create_farm_registration(user_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    return _append_entity(
        "farm_registrations",
        "farm",
        {
            "userId": user_id,
            "farmName": payload["farmName"],
            "location": payload["location"],
            "farmSize": payload["farmSize"],
            "sizeUnit": payload.get("sizeUnit", "acres"),
            "soilType": payload["soilType"],
            "irrigationType": payload["irrigationType"],
        },
    )


def list_farm_registrations(user_id: str) -> list[dict[str, Any]]:
    return _list_entities_for_user("farm_registrations", user_id)


def create_field_plot(user_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    return _append_entity(
        "field_plots",
        "field",
        {
            "userId": user_id,
            "fieldName": payload["fieldName"],
            "fieldSize": payload["fieldSize"],
            "sizeUnit": payload.get("sizeUnit", "acres"),
            "soilType": payload["soilType"],
            "cropAssigned": payload.get("cropAssigned", ""),
        },
    )


def list_field_plots(user_id: str) -> list[dict[str, Any]]:
    return _list_entities_for_user("field_plots", user_id)


def create_crop_record(user_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    return _append_entity(
        "crop_records",
        "crop",
        {
            "userId": user_id,
            "cropName": payload["cropName"],
            "variety": payload.get("variety", ""),
            "plantingDate": payload["plantingDate"],
            "expectedHarvestDate": payload["expectedHarvestDate"],
            "fieldName": payload["fieldName"],
        },
    )


def list_crop_records(user_id: str) -> list[dict[str, Any]]:
    return _list_entities_for_user("crop_records", user_id)


def create_planting_schedule(user_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    return _append_entity(
        "planting_schedules",
        "planting",
        {
            "userId": user_id,
            "cropName": payload["cropName"],
            "fieldName": payload["fieldName"],
            "plantingDate": payload["plantingDate"],
            "seedQuantity": payload["seedQuantity"],
            "fertilizerUsed": payload.get("fertilizerUsed", ""),
        },
    )


def list_planting_schedules(user_id: str) -> list[dict[str, Any]]:
    return _list_entities_for_user("planting_schedules", user_id)


def create_harvest_record(user_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    return _append_entity(
        "harvest_records",
        "harvest",
        {
            "userId": user_id,
            "cropName": payload["cropName"],
            "quantityHarvested": payload["quantityHarvested"],
            "harvestDate": payload["harvestDate"],
            "fieldName": payload["fieldName"],
        },
    )


def list_harvest_records(user_id: str) -> list[dict[str, Any]]:
    return _list_entities_for_user("harvest_records", user_id)


def create_expense_record(user_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    return _append_entity(
        "expense_records",
        "expense",
        {
            "userId": user_id,
            "expenseType": payload["expenseType"],
            "amount": payload["amount"],
            "date": payload["date"],
            "description": payload.get("description", ""),
        },
    )


def list_expense_records(user_id: str) -> list[dict[str, Any]]:
    return _list_entities_for_user("expense_records", user_id)


def set_user_revenue(user_id: str, amount: float) -> dict[str, Any]:
    store = _read_store()
    now = _now_iso()
    store["report_financials"][user_id] = {
        "userId": user_id,
        "revenue": float(amount),
        "updatedAt": now,
    }
    _write_store(store)
    return store["report_financials"][user_id]


def get_user_revenue(user_id: str) -> float:
    store = _read_store()
    row = store["report_financials"].get(user_id) or {}
    try:
        return float(row.get("revenue", 0))
    except (TypeError, ValueError):
        return 0.0


def create_input_usage_record(user_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    return _append_entity(
        "input_usage_records",
        "input",
        {
            "userId": user_id,
            "inputType": payload["inputType"],
            "inputName": payload["inputName"],
            "quantity": payload["quantity"],
            "date": payload["date"],
        },
    )


def list_input_usage_records(user_id: str) -> list[dict[str, Any]]:
    return _list_entities_for_user("input_usage_records", user_id)


def record_pest_upload_audit(
    user_id: str,
    filename: str,
    mime_type: str,
    file_size: int,
    region: str,
    month: int,
    diagnosis: str,
    confidence: str,
    source: str,
    issue_text: str,
    model_name: str,
    crop_type: str = "",
    field_name: str = "",
    image_bytes: bytes | None = None,
) -> dict[str, Any]:
    digest = sha256(image_bytes).hexdigest() if image_bytes else ""
    return _append_entity(
        "pest_upload_audits",
        "audit",
        {
            "userId": user_id,
            "filename": filename,
            "mimeType": mime_type,
            "fileSizeBytes": file_size,
            "sha256": digest,
            "region": region,
            "month": month,
            "diagnosis": diagnosis,
            "confidence": confidence,
            "source": source,
            "issueText": issue_text,
            "modelName": model_name,
            "cropType": crop_type,
            "fieldName": field_name,
        },
    )


def list_pest_upload_audits(limit: int = 300) -> list[dict[str, Any]]:
    store = _read_store()
    rows = list(reversed(store["pest_upload_audits"]))
    return rows[:limit]
