const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api";
const REQUEST_TIMEOUT = 10000;

function buildUrl(path, query = {}) {
  const url = new URL(`${API_BASE}${path}`);
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
}

async function parseError(response) {
  try {
    const data = await response.json();
    return data?.message || `Request failed (${response.status})`;
  } catch {
    const text = await response.text();
    return text || `Request failed (${response.status})`;
  }
}

async function request(path, { method = "GET", body, token, query } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });

    if (!response.ok) {
      throw new Error(await parseError(response));
    }
    return response.json();
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Request timed out. Check API availability.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function loginRequest({ email, password }) {
  return request("/auth/login", { method: "POST", body: { email, password } });
}

export async function registerRequest({ name, email, password, role }) {
  return request("/auth/register", { method: "POST", body: { name, email, password, role } });
}

export async function logoutRequest(token) {
  return request("/auth/logout", { method: "POST", token });
}

export async function meRequest(token) {
  return request("/auth/me", { token });
}

export async function getDashboardData({ region, month, token }) {
  const [summary, modules, marketRows, recommendations, weatherAlerts, analyticsBars, pestResult] = await Promise.all([
    request("/dashboard/summary", { query: { region, month }, token }),
    request("/dashboard/modules", { query: { region, month }, token }),
    request("/market/prices", { query: { region, month }, token }),
    request("/recommendations/crops", { query: { region, month }, token }),
    request("/weather/alerts", { query: { region, month }, token }),
    request("/reports/profitability", { query: { region, month }, token }),
    request("/ai/pest/latest", { query: { region, month }, token })
  ]);

  return { summary, modules, marketRows, recommendations, weatherAlerts, analyticsBars, pestResult, source: "live" };
}

export async function getKenyaAdvice({ region, month, token }) {
  const data = await request("/kenya/advice", { query: { region, month }, token });
  return { ...data, source: "live" };
}

export async function getFarmData({ region, month, token }) {
  const [overview, activities, nationalActivities, registrations, fields, crops, plantingSchedules, harvestRecords, expenses, inputUsage] =
    await Promise.all([
    request("/farm/overview", { query: { region, month }, token }),
    request("/farm/activities", { query: { region, month }, token }),
    request("/farm/activities/national", { query: { region, month }, token }),
    request("/farm/registrations", { token }),
    request("/farm/fields", { token }),
    request("/farm/crops", { token }),
    request("/farm/planting-schedules", { token }),
    request("/farm/harvest-records", { token }),
    request("/farm/expenses", { token }),
    request("/farm/input-usage", { token })
    ]);
  return {
    overview,
    activities,
    nationalActivities,
    registrations,
    fields,
    crops,
    plantingSchedules,
    harvestRecords,
    expenses,
    inputUsage,
    source: "live"
  };
}

export async function getMarketData({ region, month, token, location, sortBy }) {
  const query = {
    region,
    month,
    location: location || region,
    sortBy: sortBy || "trend_desc"
  };
  const [prices, trends] = await Promise.all([
    request("/market/prices", { query, token }),
    request("/market/trends", { query, token })
  ]);
  return { prices, trends, source: "live" };
}

export async function getAIData({ region, month, token }) {
  const [recommendations, detections] = await Promise.all([
    request("/ai/recommendations", { query: { region, month }, token }),
    request("/ai/pest/history", { query: { region, month }, token })
  ]);
  return { recommendations, detections, source: "live" };
}

export async function getReportsData({ region, month, token }) {
  const [summary, breakdown] = await Promise.all([
    request("/reports/summary", { query: { region, month }, token }),
    request("/reports/expenses", { query: { region, month }, token })
  ]);
  return { summary, breakdown, source: "live" };
}

export async function setReportRevenue(token, amount) {
  return request("/reports/revenue", { method: "POST", token, body: { amount } });
}

export async function createReportExpense(token, payload) {
  return request("/reports/expenses", { method: "POST", token, body: payload });
}

export async function getAdminUsers(token, status = "") {
  return request("/admin/users", { token, query: { status } });
}

export async function createAdminUser(token, payload) {
  return request("/admin/users", { method: "POST", token, body: payload });
}

export async function deleteAdminUser(token, userId) {
  return request(`/admin/users/${userId}`, { method: "DELETE", token });
}

export async function getAdminUserActivities(token, userId) {
  return request(`/admin/users/${userId}/activities`, { token });
}

export async function getAllActivities(token) {
  return request("/admin/activities", { token });
}

export async function getAdminPestAudits(token, limit = 300) {
  return request("/admin/pest-audits", { token, query: { limit } });
}

export async function getResponseSchemas() {
  return request("/meta/response-schemas");
}

export async function createFarmRegistration(token, payload) {
  return request("/farm/registrations", { method: "POST", token, body: payload });
}

export async function createFieldPlot(token, payload) {
  return request("/farm/fields", { method: "POST", token, body: payload });
}

export async function createCropRecord(token, payload) {
  return request("/farm/crops", { method: "POST", token, body: payload });
}

export async function createPlantingSchedule(token, payload) {
  return request("/farm/planting-schedules", { method: "POST", token, body: payload });
}

export async function createHarvestRecord(token, payload) {
  return request("/farm/harvest-records", { method: "POST", token, body: payload });
}

export async function createExpenseRecord(token, payload) {
  return request("/farm/expenses", { method: "POST", token, body: payload });
}

export async function createInputUsageRecord(token, payload) {
  return request("/farm/input-usage", { method: "POST", token, body: payload });
}

export async function submitPestDetection({ token, region, month, issue, cropType, fieldName, file }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    if (file) {
      const formData = new FormData();
      formData.append("region", region);
      formData.append("month", String(month));
      formData.append("issue", issue || "");
      formData.append("cropType", cropType || "");
      formData.append("fieldName", fieldName || "");
      formData.append("image", file);

      const response = await fetch(buildUrl("/ai/pest-detect"), {
        method: "POST",
        signal: controller.signal,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }
      return response.json();
    }

    return request("/ai/pest-detect", {
      method: "POST",
      token,
      body: {
        region,
        month,
        issue: issue || "",
        cropType: cropType || "",
        fieldName: fieldName || ""
      }
    });
  } finally {
    clearTimeout(timeout);
  }
}
