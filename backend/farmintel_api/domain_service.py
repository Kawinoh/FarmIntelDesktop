from .kenya_data import NATIONAL_PLANTING_ACTIVITIES, REGION_PROFILES
from .utils import month_to_season, resolve_region


def _raw_market_prices(region: str) -> list[dict]:
    base = [
        {"crop": "Maize", "nairobi": 45, "kisumu": 48, "mombasa": 50},
        {"crop": "Tomatoes", "nairobi": 80, "kisumu": 75, "mombasa": 85},
        {"crop": "Beans", "nairobi": 130, "kisumu": 126, "mombasa": 140},
        {"crop": "Onions", "nairobi": 67, "kisumu": 63, "mombasa": 72},
    ]

    if region == "Mombasa":
        return [{**row, "mombasa": row["mombasa"] + 4} for row in base]
    if region == "Kisumu":
        return [{**row, "kisumu": row["kisumu"] + 3} for row in base]
    if region == "Nairobi":
        return [{**row, "nairobi": row["nairobi"] + 2} for row in base]
    return base


def _best_market(row: dict) -> tuple[str, int]:
    candidates = {"Nairobi": row["nairobi"], "Kisumu": row["kisumu"], "Mombasa": row["mombasa"]}
    name = max(candidates, key=candidates.get)
    return name, candidates[name]


def _sort_market_rows(rows: list[dict], sort_by: str) -> list[dict]:
    sortable = list(rows)
    if sort_by == "crop_desc":
        sortable.sort(key=lambda row: row["crop"].lower(), reverse=True)
    elif sort_by == "best_market_desc":
        sortable.sort(key=lambda row: _best_market(row)[1], reverse=True)
    elif sort_by == "nairobi_desc":
        sortable.sort(key=lambda row: row["nairobi"], reverse=True)
    elif sort_by == "kisumu_desc":
        sortable.sort(key=lambda row: row["kisumu"], reverse=True)
    elif sort_by == "mombasa_desc":
        sortable.sort(key=lambda row: row["mombasa"], reverse=True)
    else:
        sortable.sort(key=lambda row: row["crop"].lower())
    return sortable


def build_kenya_advice(region: str, month: int) -> dict:
    selected_region = resolve_region(region)
    profile = REGION_PROFILES[selected_region]
    season = month_to_season(month)
    crops = profile["crops"][season["key"]]
    pests = profile["pests"][season["key"]]
    activities = [
        f"Land preparation and seed planning for {season['label']}.",
        f"Plant {crops[0]} and {crops[1]} in staggered blocks to reduce weather risk.",
        f"Scout early for {pests[0]} every 5-7 days.",
        "Track costs and expected market windows before harvest.",
    ]
    return {
        "region": selected_region,
        "season": season["label"],
        "conditions": profile["conditions"],
        "crops": crops,
        "pests": pests,
        "marketAdvice": profile["market_advice"],
        "activities": activities,
    }


def market_prices(region: str, sort_by: str = "crop_asc") -> list[dict]:
    normalized_region = resolve_region(region)
    rows = _sort_market_rows(_raw_market_prices(normalized_region), sort_by)
    return [
        {
            **row,
            "nairobi": f"{row['nairobi']}/kg",
            "kisumu": f"{row['kisumu']}/kg",
            "mombasa": f"{row['mombasa']}/kg",
            "bestMarket": _best_market(row)[0],
        }
        for row in rows
    ]


def dashboard_summary(region: str, month: int) -> list[dict]:
    advice = build_kenya_advice(region, month)
    return [
        {"label": "Total Fields", "value": "28", "delta": "+4 this month", "tone": "emerald"},
        {"label": "Crops Planted", "value": str(len(advice["crops"]) + 7), "delta": "Region adjusted", "tone": "sky"},
        {"label": "Upcoming Harvests", "value": "7", "delta": "Next in 6 days", "tone": "amber"},
        {"label": "Farm Expenses", "value": "KES 452,500", "delta": "14% lower vs last season", "tone": "violet"},
        {"label": "Estimated Profit", "value": "KES 1.34M", "delta": "Season projection", "tone": "teal"},
    ]


def dashboard_modules(region: str, month: int) -> list[dict]:
    advice = build_kenya_advice(region, month)
    return [
        {
            "title": "Farm Management",
            "summary": "Field, crop, input, inventory, and expense records in one stream.",
            "accent": "emerald",
            "points": ["28 active fields", "95% records complete", "Inventory tracked"],
        },
        {
            "title": "Market Price Intelligence",
            "summary": "Compare markets and pick the best destination for each crop.",
            "accent": "sky",
            "points": ["Nairobi, Kisumu, Mombasa", "Daily updates", "Trend tracking"],
        },
        {
            "title": "Crop Recommendation",
            "summary": "Season + weather + region + demand based crop suggestions.",
            "accent": "teal",
            "points": advice["crops"][:3],
        },
        {
            "title": "Pest & Disease Detection",
            "summary": "Image-based disease checks with treatment recommendations.",
            "accent": "violet",
            "points": [advice["pests"][0], advice["pests"][1] if len(advice["pests"]) > 1 else "Nutrient stress watch", "Action plan ready"],
        },
        {
            "title": "Weather & Alerts",
            "summary": "Seasonal weather and risk alerts tied to your current region.",
            "accent": "amber",
            "points": ["Rainfall watch", "Spray timing alerts", "Heat stress notifications"],
        },
        {
            "title": "Reports & Analytics",
            "summary": "Profitability, yield trends, and expense breakdown by crop.",
            "accent": "rose",
            "points": ["Revenue tracking", "Expense categories", "Net margin overview"],
        },
    ]


def weather_alerts(region: str, month: int) -> list[dict]:
    advice = build_kenya_advice(region, month)
    return [
        {"day": "Mon", "title": "Rain window expected", "detail": "Adjust fertilizer top-dressing schedule."},
        {"day": "Tue", "title": "Pest scouting reminder", "detail": f"Inspect for {advice['pests'][0]}."},
        {"day": "Thu", "title": "Market review", "detail": "Check prices before harvest logistics booking."},
    ]


def profitability_bars(region: str, month: int) -> list[dict]:
    crops = build_kenya_advice(region, month)["crops"]
    return [
        {"crop": crops[0], "profit": 74, "tone": "emerald"},
        {"crop": crops[1], "profit": 63, "tone": "sky"},
        {"crop": crops[2], "profit": 57, "tone": "amber"},
        {"crop": "Onions", "profit": 68, "tone": "violet"},
    ]


def pest_latest(region: str, month: int) -> dict:
    top_pest = build_kenya_advice(region, month)["pests"][0]
    return {
        "disease": top_pest,
        "solution": "Apply approved treatment and re-scout affected blocks in 5 days.",
    }


def farm_overview() -> dict:
    return {
        "activePlots": 28,
        "plantingTasks": 12,
        "inputStockHealth": "Good",
        "irrigationStatus": "72% complete",
    }


def farm_activities(region: str, month: int) -> list[dict]:
    advice = build_kenya_advice(region, month)
    return [
        {"id": index + 1, "task": item, "period": advice["season"], "priority": "High" if index == 0 else "Medium"}
        for index, item in enumerate(advice["activities"])
    ]


def market_trends(region: str, sort_by: str = "trend_desc") -> list[dict]:
    normalized_region = resolve_region(region)
    profiles = {
        "Maize": {"trendValue": 4.2, "insight": "Demand increasing in Kisumu"},
        "Tomatoes": {"trendValue": 6.1, "insight": "Mombasa remains premium"},
        "Beans": {"trendValue": 2.3, "insight": "Stable demand in Nairobi"},
        "Onions": {"trendValue": 1.8, "insight": "Supply improving this month"},
    }
    rows = _raw_market_prices(normalized_region)
    trends = []
    for row in rows:
        market_name, market_price = _best_market(row)
        baseline = profiles[row["crop"]]
        trends.append(
            {
                "crop": row["crop"],
                "trend": f"+{baseline['trendValue']:.1f}%",
                "trendValue": baseline["trendValue"],
                "bestMarket": market_name,
                "bestPrice": f"{market_price}/kg",
                "insight": baseline["insight"],
                "regionContext": normalized_region,
            }
        )

    if sort_by == "crop_desc":
        trends.sort(key=lambda item: item["crop"].lower(), reverse=True)
    elif sort_by == "best_market_desc":
        trends.sort(key=lambda item: int(item["bestPrice"].split("/")[0]), reverse=True)
    elif sort_by == "trend_asc":
        trends.sort(key=lambda item: item["trendValue"])
    else:
        trends.sort(key=lambda item: item["trendValue"], reverse=True)

    return trends


def ai_recommendations(region: str, month: int) -> list[dict]:
    advice = build_kenya_advice(region, month)
    return [
        {"crop": crop, "reason": f"{advice['season']} suitability and demand potential in {region}."}
        for crop in advice["crops"]
    ]


def ai_pest_history(region: str, month: int) -> list[dict]:
    pests = build_kenya_advice(region, month)["pests"]
    return [
        {
            "id": f"d-{index}",
            "issue": pest,
            "confidence": f"{92 - (index * 3)}%",
            "action": "Run scouting, then apply approved treatment if threshold exceeded.",
        }
        for index, pest in enumerate(pests)
    ]


def pest_diagnosis(region: str, month: int, issue: str | None = None, filename: str | None = None) -> dict:
    advice = build_kenya_advice(region, month)
    query = f"{issue or ''} {filename or ''}".strip().lower()

    knowledge = [
        {
            "keywords": ["rust", "maize rust"],
            "diagnosis": "Maize Rust",
            "confidence": 94,
            "recommendation": "Apply a recommended fungicide and remove heavily infected leaves.",
        },
        {
            "keywords": ["blight", "late blight"],
            "diagnosis": "Late Blight",
            "confidence": 91,
            "recommendation": "Use preventive fungicide spray and improve field aeration.",
        },
        {
            "keywords": ["aphid", "aphids"],
            "diagnosis": "Aphid Infestation",
            "confidence": 89,
            "recommendation": "Apply insecticidal soap and monitor vector-transmitted diseases.",
        },
        {
            "keywords": ["armyworm", "fall armyworm"],
            "diagnosis": "Fall Armyworm",
            "confidence": 92,
            "recommendation": "Use approved pesticide and scout at least twice weekly.",
        },
        {
            "keywords": ["wilt", "bacterial wilt"],
            "diagnosis": "Bacterial Wilt Risk",
            "confidence": 86,
            "recommendation": "Rogue infected plants and rotate with non-solanaceous crops.",
        },
    ]

    matched = next((item for item in knowledge if any(keyword in query for keyword in item["keywords"])), None)
    if matched:
        diagnosis = matched
        source = "keyword-match"
    else:
        diagnosis = {
            "diagnosis": advice["pests"][0],
            "confidence": 78,
            "recommendation": "Use field scouting notes and submit a clearer image for higher confidence.",
        }
        source = "regional-fallback"

    return {
        "region": advice["region"],
        "season": advice["season"],
        "inputIssue": issue or "",
        "inputFilename": filename or "",
        "diagnosis": diagnosis["diagnosis"],
        "confidence": f"{diagnosis['confidence']}%",
        "recommendation": diagnosis["recommendation"],
        "source": source,
    }


def reports_summary() -> dict:
    return {
        "revenue": "KES 2,450,000",
        "expenses": "KES 1,080,000",
        "profit": "KES 1,370,000",
        "roi": "56%",
    }


def expense_breakdown() -> list[dict]:
    return [
        {"category": "Seeds", "amount": "KES 180,000"},
        {"category": "Fertilizer", "amount": "KES 320,000"},
        {"category": "Pesticides", "amount": "KES 140,000"},
        {"category": "Labor", "amount": "KES 290,000"},
        {"category": "Logistics", "amount": "KES 150,000"},
    ]


def national_activities() -> list[dict]:
    return NATIONAL_PLANTING_ACTIVITIES
