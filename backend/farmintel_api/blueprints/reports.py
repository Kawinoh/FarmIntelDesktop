from flask import Blueprint, g, jsonify, request

from ..auth import require_auth
from ..domain_service import profitability_bars
from ..storage import (
    create_expense_record,
    get_user_revenue,
    list_expense_records,
    record_activity,
    set_user_revenue,
)
from ..utils import read_region_month_from_query, utc_now

reports_bp = Blueprint("reports", __name__)


def _parse_amount(value) -> float | None:
    text = str(value or "").strip().replace(",", "")
    if not text:
        return None
    try:
        amount = float(text)
    except ValueError:
        return None
    if amount < 0:
        return None
    return amount


def _format_kes(amount: float) -> str:
    return f"KES {amount:,.2f}"


def _compute_summary(user_id: str) -> dict:
    revenue_amount = get_user_revenue(user_id)
    expense_rows = list_expense_records(user_id)
    total_expenses = sum(_parse_amount(row.get("amount")) or 0 for row in expense_rows)
    profit_amount = revenue_amount - total_expenses

    if profit_amount > 0:
        status = "Profit"
        status_tone = "profit"
    elif profit_amount < 0:
        status = "Loss"
        status_tone = "loss"
    else:
        status = "Break-even"
        status_tone = "neutral"

    roi = (profit_amount / total_expenses * 100) if total_expenses > 0 else 0.0
    return {
        "revenue": _format_kes(revenue_amount),
        "expenses": _format_kes(total_expenses),
        "profit": _format_kes(profit_amount),
        "roi": f"{roi:.1f}%",
        "status": status,
        "statusTone": status_tone,
        "revenueAmount": round(revenue_amount, 2),
        "expensesAmount": round(total_expenses, 2),
        "profitAmount": round(profit_amount, 2),
        "roiAmount": round(roi, 2),
    }


def _compute_expense_breakdown(user_id: str) -> dict:
    rows = list_expense_records(user_id)
    grouped: dict[str, float] = {}
    for row in rows:
        category = str(row.get("expenseType") or "Other").strip() or "Other"
        amount = _parse_amount(row.get("amount")) or 0.0
        grouped[category] = grouped.get(category, 0.0) + amount

    items = [{"category": key, "amount": _format_kes(value), "amountValue": round(value, 2)} for key, value in grouped.items()]
    items.sort(key=lambda item: item["amountValue"], reverse=True)

    total = sum(item["amountValue"] for item in items)
    return {
        "items": items,
        "total": _format_kes(total),
        "totalAmount": round(total, 2),
        "entries": len(rows),
    }


@reports_bp.get("/profitability")
@require_auth
def profitability():
    region, month = read_region_month_from_query()
    return jsonify(profitability_bars(region, month))


@reports_bp.get("/summary")
@require_auth
def summary():
    return jsonify(_compute_summary(g.current_user["id"]))


@reports_bp.post("/revenue")
@require_auth
def save_revenue():
    payload = request.get_json(silent=True) or {}
    amount = _parse_amount(payload.get("amount"))
    if amount is None:
        return jsonify({"message": "amount is required and must be a non-negative number."}), 400

    row = set_user_revenue(g.current_user["id"], amount)
    record_activity(
        g.current_user["id"],
        "report_revenue_set",
        "/api/reports/revenue",
        {"amount": row["revenue"]},
    )
    return jsonify({"summary": _compute_summary(g.current_user["id"])})


@reports_bp.get("/expenses")
@require_auth
def expenses():
    return jsonify(_compute_expense_breakdown(g.current_user["id"]))


@reports_bp.post("/expenses")
@require_auth
def add_expense():
    payload = request.get_json(silent=True) or {}
    expense_type = (payload.get("expenseType") or "").strip()
    amount = _parse_amount(payload.get("amount"))
    date = (payload.get("date") or "").strip() or utc_now().date().isoformat()
    description = (payload.get("description") or "").strip()

    if not expense_type:
        return jsonify({"message": "expenseType is required."}), 400
    if amount is None:
        return jsonify({"message": "amount is required and must be a non-negative number."}), 400

    row = create_expense_record(
        g.current_user["id"],
        {
            "expenseType": expense_type,
            "amount": round(amount, 2),
            "date": date,
            "description": description,
        },
    )
    record_activity(
        g.current_user["id"],
        "report_expense_add",
        "/api/reports/expenses",
        {"expenseId": row["id"], "amount": row["amount"], "expenseType": row["expenseType"]},
    )
    return jsonify({"entry": row, "breakdown": _compute_expense_breakdown(g.current_user["id"]), "summary": _compute_summary(g.current_user["id"])}), 201
