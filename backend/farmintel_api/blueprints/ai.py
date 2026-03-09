from flask import Blueprint, current_app, g, jsonify, request

from ..auth import require_auth
from ..domain_service import ai_pest_history, ai_recommendations, pest_diagnosis, pest_latest
from ..pest_model_hook import run_pest_model_hook
from ..storage import record_activity, record_pest_upload_audit
from ..utils import month_to_season, read_region_month_from_query, resolve_month, resolve_region

ai_bp = Blueprint("ai", __name__)


@ai_bp.get("/recommendations")
@require_auth
def recommendations():
    region, month = read_region_month_from_query()
    return jsonify(ai_recommendations(region, month))


@ai_bp.get("/pest/latest")
@require_auth
def latest():
    region, month = read_region_month_from_query()
    return jsonify(pest_latest(region, month))


@ai_bp.get("/pest/history")
@require_auth
def history():
    region, month = read_region_month_from_query()
    return jsonify(ai_pest_history(region, month))


@ai_bp.post("/pest-detect")
@require_auth
def detect():
    content_type = request.content_type or ""
    file_bytes: bytes | None = None
    filename = ""
    mime_type = ""
    issue = ""
    crop_type = ""
    field_name = ""

    if "multipart/form-data" in content_type:
        issue = (request.form.get("issue") or "").strip()
        crop_type = (request.form.get("cropType") or "").strip()
        field_name = (request.form.get("fieldName") or "").strip()
        file = request.files.get("image")
        if file:
            filename = file.filename or ""
            mime_type = file.mimetype or "application/octet-stream"
            file_bytes = file.read()
        region = resolve_region(request.form.get("region"))
        month = resolve_month(request.form.get("month"))
    else:
        payload = request.get_json(silent=True) or {}
        issue = (payload.get("issue") or "").strip()
        crop_type = (payload.get("cropType") or "").strip()
        field_name = (payload.get("fieldName") or "").strip()
        filename = (payload.get("filename") or "").strip()
        region = resolve_region(payload.get("region"))
        month = resolve_month(payload.get("month"))

    hook_prediction = None
    model_error = ""
    try:
        hook_prediction = run_pest_model_hook(
            hook_url=current_app.config.get("PEST_MODEL_HOOK_URL", ""),
            hook_module=current_app.config.get("PEST_MODEL_HOOK_MODULE", ""),
            image_bytes=file_bytes,
            filename=filename,
            issue_text=issue,
            crop_type=crop_type,
            field_name=field_name,
            region=region,
            month=month,
        )
    except Exception as exc:
        model_error = str(exc)

    if hook_prediction:
        result = {
            "region": region,
            "season": month_to_season(month)["label"],
            "inputIssue": issue,
            "inputCropType": crop_type,
            "inputFieldName": field_name,
            "inputFilename": filename,
            "diagnosis": hook_prediction["diagnosis"],
            "confidence": hook_prediction["confidence"],
            "recommendation": hook_prediction["recommendation"],
            "source": hook_prediction["source"],
            "modelName": hook_prediction["modelName"],
        }
    else:
        fallback = pest_diagnosis(region, month, issue=issue, filename=filename)
        result = {
            **fallback,
            "modelName": "regional-rules",
            "inputCropType": crop_type,
            "inputFieldName": field_name,
        }
        if model_error:
            result["modelError"] = model_error

    file_size = len(file_bytes) if file_bytes else 0
    audit = record_pest_upload_audit(
        user_id=g.current_user["id"],
        filename=filename or "text-input",
        mime_type=mime_type or "text/plain",
        file_size=file_size,
        region=region,
        month=month,
        diagnosis=result["diagnosis"],
        confidence=result["confidence"],
        source=result["source"],
        issue_text=issue,
        model_name=result.get("modelName", "unknown"),
        crop_type=crop_type,
        field_name=field_name,
        image_bytes=file_bytes,
    )
    record_activity(
        g.current_user["id"],
        "pest_detect",
        "/api/ai/pest-detect",
        {
            "region": region,
            "month": month,
            "auditId": audit["id"],
            "source": result["source"],
            "modelName": result.get("modelName", ""),
        },
    )

    return jsonify(result)
