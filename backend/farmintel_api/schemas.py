from .utils import utc_now_iso

USER_SCHEMA = {
    "type": "object",
    "required": ["id", "name", "email", "role", "status", "createdAt", "isActive"],
    "properties": {
        "id": {"type": "string"},
        "name": {"type": "string"},
        "email": {"type": "string"},
        "role": {"type": "string", "enum": ["admin", "manager", "field-officer", "analyst"]},
        "status": {"type": "string", "enum": ["online", "offline"]},
        "isActive": {"type": "boolean"},
        "createdAt": {"type": ["string", "null"], "format": "date-time"},
        "lastSeen": {"type": ["string", "null"], "format": "date-time"},
    },
}

ACTIVITY_SCHEMA = {
    "type": "object",
    "required": ["id", "userId", "action", "path", "timestamp"],
    "properties": {
        "id": {"type": "string"},
        "userId": {"type": "string"},
        "action": {"type": "string"},
        "path": {"type": "string"},
        "timestamp": {"type": "string", "format": "date-time"},
        "metadata": {"type": "object"},
    },
}

PEST_AUDIT_SCHEMA = {
    "type": "object",
    "required": [
        "id",
        "createdAt",
        "userId",
        "filename",
        "mimeType",
        "fileSizeBytes",
        "sha256",
        "region",
        "month",
        "diagnosis",
        "confidence",
        "source",
        "issueText",
        "modelName",
        "cropType",
        "fieldName",
    ],
    "properties": {
        "id": {"type": "string"},
        "createdAt": {"type": "string", "format": "date-time"},
        "userId": {"type": "string"},
        "filename": {"type": "string"},
        "mimeType": {"type": "string"},
        "fileSizeBytes": {"type": "integer"},
        "sha256": {"type": "string"},
        "region": {"type": "string"},
        "month": {"type": "integer"},
        "diagnosis": {"type": "string"},
        "confidence": {"type": "string"},
        "source": {"type": "string"},
        "issueText": {"type": "string"},
        "modelName": {"type": "string"},
        "cropType": {"type": "string"},
        "fieldName": {"type": "string"},
    },
}

RESPONSE_SCHEMAS = {
    "AuthLoginResponse": {
        "type": "object",
        "required": ["token", "user", "welcomeMessage", "serverTime"],
        "properties": {
            "token": {"type": "string"},
            "user": USER_SCHEMA,
            "welcomeMessage": {"type": "string"},
            "serverTime": {"type": "string", "format": "date-time"},
        },
    },
    "AuthRegisterResponse": {
        "type": "object",
        "required": ["token", "user", "welcomeMessage", "serverTime"],
        "properties": {
            "token": {"type": "string"},
            "user": USER_SCHEMA,
            "welcomeMessage": {"type": "string"},
            "serverTime": {"type": "string", "format": "date-time"},
        },
    },
    "AuthMeResponse": {
        "type": "object",
        "required": ["user", "serverTime"],
        "properties": {
            "user": USER_SCHEMA,
            "serverTime": {"type": "string", "format": "date-time"},
        },
    },
    "SummaryStatsResponse": {"type": "array", "items": {"type": "object"}},
    "DashboardModulesResponse": {"type": "array", "items": {"type": "object"}},
    "MarketPricesResponse": {"type": "array", "items": {"type": "object"}},
    "CropRecommendationsResponse": {"type": "array", "items": {"type": "string"}},
    "WeatherAlertsResponse": {"type": "array", "items": {"type": "object"}},
    "ProfitabilityBarsResponse": {"type": "array", "items": {"type": "object"}},
    "PestLatestResponse": {"type": "object"},
    "KenyaAdviceResponse": {"type": "object"},
    "FarmOverviewResponse": {"type": "object"},
    "FarmActivitiesResponse": {"type": "array", "items": {"type": "object"}},
    "FarmRegistrationsResponse": {"type": "array", "items": {"type": "object"}},
    "FarmFieldsResponse": {"type": "array", "items": {"type": "object"}},
    "FarmCropsResponse": {"type": "array", "items": {"type": "object"}},
    "PlantingSchedulesResponse": {"type": "array", "items": {"type": "object"}},
    "HarvestRecordsResponse": {"type": "array", "items": {"type": "object"}},
    "ExpenseRecordsResponse": {"type": "array", "items": {"type": "object"}},
    "InputUsageResponse": {"type": "array", "items": {"type": "object"}},
    "MarketTrendsResponse": {"type": "array", "items": {"type": "object"}},
    "AiRecommendationsResponse": {"type": "array", "items": {"type": "object"}},
    "AiPestHistoryResponse": {"type": "array", "items": {"type": "object"}},
    "AiPestDetectResponse": {"type": "object"},
    "ReportSummaryResponse": {
        "type": "object",
        "required": ["revenue", "expenses", "profit", "roi", "status", "statusTone"],
        "properties": {
            "revenue": {"type": "string"},
            "expenses": {"type": "string"},
            "profit": {"type": "string"},
            "roi": {"type": "string"},
            "status": {"type": "string"},
            "statusTone": {"type": "string"},
            "revenueAmount": {"type": "number"},
            "expensesAmount": {"type": "number"},
            "profitAmount": {"type": "number"},
            "roiAmount": {"type": "number"},
        },
    },
    "ReportExpensesResponse": {
        "type": "object",
        "required": ["items", "total", "totalAmount", "entries"],
        "properties": {
            "items": {"type": "array", "items": {"type": "object"}},
            "total": {"type": "string"},
            "totalAmount": {"type": "number"},
            "entries": {"type": "integer"},
        },
    },
    "AdminUsersResponse": {"type": "array", "items": USER_SCHEMA},
    "AdminActivitiesResponse": {"type": "array", "items": ACTIVITY_SCHEMA},
    "PestAuditResponse": {"type": "array", "items": PEST_AUDIT_SCHEMA},
    "CreateUserResponse": {
        "type": "object",
        "required": ["user", "serverTime"],
        "properties": {
            "user": USER_SCHEMA,
            "serverTime": {"type": "string", "format": "date-time"},
        },
    },
}


def schemas_catalog() -> dict:
    return {"generatedAt": utc_now_iso(), "schemas": RESPONSE_SCHEMAS}
