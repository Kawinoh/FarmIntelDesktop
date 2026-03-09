from datetime import UTC, datetime

from flask import request

from .kenya_data import KENYA_REGIONS


def utc_now() -> datetime:
    return datetime.now(UTC)


def utc_now_iso() -> str:
    return utc_now().isoformat()


def month_to_season(month: int) -> dict[str, str]:
    if month in (3, 4, 5):
        return {"key": "long_rains", "label": "Long Rains (Mar-May)"}
    if month in (10, 11, 12):
        return {"key": "short_rains", "label": "Short Rains (Oct-Dec)"}
    return {"key": "dry", "label": "Dry/Transition Season"}


def _normalize_region_text(value: str | None) -> str:
    return " ".join(str(value or "").strip().replace("-", " ").split()).lower()


def resolve_region(region: str | None) -> str:
    normalized = _normalize_region_text(region)
    if normalized.endswith(" county"):
        normalized = normalized[: -len(" county")].strip()

    lookup = {_normalize_region_text(item): item for item in KENYA_REGIONS}
    matched = lookup.get(normalized)
    if matched:
        return matched
    return "Nairobi"


def resolve_month(month: int | None) -> int:
    try:
        parsed = int(month) if month is not None else utc_now().month
    except (TypeError, ValueError):
        parsed = utc_now().month
    return parsed if 1 <= parsed <= 12 else utc_now().month


def read_region_month_from_query() -> tuple[str, int]:
    region = resolve_region(request.args.get("region"))
    month = resolve_month(request.args.get("month"))
    return region, month
