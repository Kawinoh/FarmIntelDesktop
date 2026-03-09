import base64
import importlib
import json
from typing import Any
from urllib import error, request


def _normalize_prediction(data: dict[str, Any], source_label: str, model_name: str) -> dict[str, Any]:
    diagnosis = str(data.get("diagnosis") or data.get("label") or "").strip()
    confidence = data.get("confidence")
    recommendation = str(data.get("recommendation") or data.get("advice") or "").strip()

    if not diagnosis or not recommendation:
        raise ValueError("Model response must include diagnosis and recommendation.")

    if isinstance(confidence, (int, float)):
        confidence_text = f"{round(float(confidence) * 100) if float(confidence) <= 1 else round(float(confidence))}%"
    else:
        confidence_text = str(confidence or "80%")

    return {
        "diagnosis": diagnosis,
        "confidence": confidence_text,
        "recommendation": recommendation,
        "source": source_label,
        "modelName": model_name,
    }


def _predict_via_module(hook_module: str, payload: dict[str, Any]) -> dict[str, Any] | None:
    if not hook_module:
        return None
    module = importlib.import_module(hook_module)
    predict_fn = getattr(module, "predict_pest", None)
    if not callable(predict_fn):
        raise RuntimeError(f"Module {hook_module} must expose predict_pest(payload).")
    result = predict_fn(payload)
    if not isinstance(result, dict):
        raise RuntimeError("predict_pest must return a dict response.")
    return _normalize_prediction(result, source_label="model-module", model_name=hook_module)


def _predict_via_http(endpoint: str, payload: dict[str, Any], timeout_seconds: int = 12) -> dict[str, Any] | None:
    if not endpoint:
        return None
    data = json.dumps(payload).encode("utf-8")
    req = request.Request(
        endpoint,
        data=data,
        method="POST",
        headers={"Content-Type": "application/json"},
    )
    try:
        with request.urlopen(req, timeout=timeout_seconds) as resp:
            body = resp.read().decode("utf-8")
            parsed = json.loads(body)
            model_name = str(parsed.get("modelName") or parsed.get("model") or endpoint)
            return _normalize_prediction(parsed, source_label="model-http", model_name=model_name)
    except error.URLError as exc:
        raise RuntimeError(f"Model hook HTTP call failed: {exc}") from exc


def run_pest_model_hook(
    *,
    hook_url: str,
    hook_module: str,
    image_bytes: bytes | None,
    filename: str,
    issue_text: str,
    crop_type: str,
    field_name: str,
    region: str,
    month: int,
) -> dict[str, Any] | None:
    if not hook_url and not hook_module:
        return None

    payload = {
        "filename": filename,
        "issue": issue_text,
        "cropType": crop_type,
        "fieldName": field_name,
        "region": region,
        "month": month,
        "imageBase64": base64.b64encode(image_bytes).decode("utf-8") if image_bytes else "",
    }

    if hook_module:
        try:
            return _predict_via_module(hook_module, payload)
        except Exception:
            # Fall through to HTTP hook if module hook fails.
            pass

    if hook_url:
        return _predict_via_http(hook_url, payload)

    return None
