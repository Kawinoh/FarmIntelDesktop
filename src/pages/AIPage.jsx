import { useEffect, useMemo, useState } from "react";
import { getSeasonByMonth, kenyaRegions } from "../data/kenya";
import {
  getAIData,
  getFarmData,
  getKenyaAdvice,
  getMarketData,
  getReportsData,
  submitPestDetection
} from "../services/api";
import { useAuth } from "../state/AuthContext";
import { usePreferences } from "../state/PreferencesContext";

const soilTypeOptions = ["Loamy", "Clay", "Sandy", "Silty", "Black cotton", "Mixed"];
const rainfallLevelOptions = ["Low", "Moderate", "High"];
const farmSizeOptions = [
  { value: "small", label: "Small (<=5 acres)" },
  { value: "medium", label: "Medium (5-20 acres)" },
  { value: "large", label: "Large (>20 acres)" }
];
const seasonOptions = [
  { value: "longRains", label: "Long Rains (Mar-May)" },
  { value: "shortRains", label: "Short Rains (Oct-Dec)" },
  { value: "dry", label: "Dry / Transition" }
];
const periodOptions = [
  { value: "month", label: "This Month" },
  { value: "season", label: "This Season" },
  { value: "year", label: "This Year" }
];

const defaultCropPrices = {
  maize: 45,
  tomatoes: 80,
  beans: 130,
  onions: 67,
  potatoes: 70,
  rice: 60,
  sorghum: 55,
  "green grams": 95,
  cowpeas: 65,
  kale: 50
};

const soilCropMatch = {
  Loamy: ["Maize", "Beans", "Tomatoes", "Potatoes", "Onions", "Cabbage"],
  Clay: ["Rice", "Wheat", "Beans", "Kale", "Napier grass"],
  Sandy: ["Onions", "Watermelon", "Cassava", "Cowpeas", "Green grams"],
  Silty: ["Tomatoes", "Spinach", "Beans", "Maize", "Kale"],
  "Black cotton": ["Cotton", "Sorghum", "Wheat", "Beans"],
  Mixed: ["Maize", "Beans", "Tomatoes", "Onions", "Sorghum", "Potatoes"]
};

const rainfallCropMatch = {
  Low: ["Sorghum", "Millet", "Cowpeas", "Green grams", "Cassava", "Onions"],
  Moderate: ["Maize", "Beans", "Tomatoes", "Onions", "Potatoes", "Kale"],
  High: ["Rice", "Bananas", "Sugarcane", "Tea", "Coffee", "Cabbage"]
};

const farmSizeCropMatch = {
  small: ["Tomatoes", "Onions", "Kale", "Spinach", "French Beans"],
  medium: ["Maize", "Beans", "Tomatoes", "Onions", "Potatoes"],
  large: ["Maize", "Wheat", "Rice", "Sorghum", "Sugarcane"]
};

const currencyFormat = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function parseNumber(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  const match = String(value || "")
    .replace(/,/g, "")
    .match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

function formatCurrency(value) {
  return currencyFormat.format(Number.isFinite(value) ? value : 0);
}

function toAcres(size, unit) {
  const numeric = parseNumber(size);
  if (numeric <= 0) {
    return 0;
  }
  return normalizeText(unit).startsWith("hect") ? numeric * 2.47105 : numeric;
}

function parseDate(value) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toIsoDate(value) {
  const date = parseDate(value);
  return date ? date.toISOString().slice(0, 10) : "";
}

function matchesFilter(value, filterValue) {
  return filterValue === "all" || normalizeText(value) === normalizeText(filterValue);
}

function inDateRange(dateText, start, end) {
  const date = parseDate(dateText);
  return date ? date >= start && date <= end : false;
}

function getPeriodBounds(period, month) {
  const year = new Date().getFullYear();
  if (period === "month") {
    return {
      label: "Monthly",
      start: new Date(year, month - 1, 1),
      end: new Date(year, month, 0)
    };
  }
  if (period === "year") {
    return {
      label: "Yearly",
      start: new Date(year, 0, 1),
      end: new Date(year, 11, 31)
    };
  }
  const season = getSeasonByMonth(month);
  if (season.key === "longRains") {
    return {
      label: season.label,
      start: new Date(year, 2, 1),
      end: new Date(year, 4, 31)
    };
  }
  if (season.key === "shortRains") {
    return {
      label: season.label,
      start: new Date(year, 9, 1),
      end: new Date(year, 11, 31)
    };
  }
  return {
    label: season.label,
    start: new Date(year, 5, 1),
    end: new Date(year, 8, 30)
  };
}

function buildDiseaseDetails(result) {
  const diagnosis = result?.diagnosis || "Unknown issue";
  const normalized = normalizeText(diagnosis);
  const knowledge = [
    {
      matcher: /early blight/,
      symptoms: ["Brown leaf spots", "Yellowing leaves", "Concentric ring lesions"],
      treatment: "Apply copper fungicide and remove heavily infected leaves."
    },
    {
      matcher: /late blight|blight/,
      symptoms: ["Dark water-soaked lesions", "Leaf collapse", "Brown stem patches"],
      treatment: "Apply protective fungicide and improve spacing for airflow."
    },
    {
      matcher: /rust/,
      symptoms: ["Orange or brown pustules", "Leaf drying", "Reduced photosynthesis"],
      treatment: "Use recommended foliar fungicide and destroy infected residue."
    },
    {
      matcher: /aphid/,
      symptoms: ["Curled young leaves", "Sticky honeydew", "Clusters under leaves"],
      treatment: "Spray insecticidal soap and control ants around infested plants."
    },
    {
      matcher: /armyworm/,
      symptoms: ["Windowpane feeding", "Ragged leaf edges", "Larvae in plant whorls"],
      treatment: "Scout twice weekly and apply approved larvicide at threshold."
    },
    {
      matcher: /wilt/,
      symptoms: ["Sudden wilting", "Stem discoloration", "Progressive plant collapse"],
      treatment: "Rogue infected plants and rotate with non-host crops."
    }
  ];
  const matched = knowledge.find((item) => item.matcher.test(normalized));
  return {
    disease: diagnosis,
    symptoms: matched?.symptoms || ["Leaf spots", "Discoloration", "Stunted growth signs"],
    treatment:
      result?.recommendation ||
      matched?.treatment ||
      "Consult an agronomist and submit a clearer image for a higher-confidence diagnosis."
  };
}

export default function AIPage() {
  const { region, month } = usePreferences();
  const { token } = useAuth();

  const [aiData, setAiData] = useState(null);
  const [advice, setAdvice] = useState(null);
  const [farmData, setFarmData] = useState(null);
  const [reportsData, setReportsData] = useState(null);
  const [marketData, setMarketData] = useState(null);
  const [error, setError] = useState("");
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isGeneratingAdvisor, setIsGeneratingAdvisor] = useState(false);

  const [performanceForm, setPerformanceForm] = useState({
    farmName: "all",
    fieldName: "all",
    cropName: "all",
    period: "season"
  });
  const [performanceResult, setPerformanceResult] = useState(null);

  const [advisorForm, setAdvisorForm] = useState({
    soilType: "Loamy",
    rainfallLevel: "Moderate",
    season: getSeasonByMonth(month).key,
    farmSize: "medium",
    location: region
  });
  const [advisorResult, setAdvisorResult] = useState(null);

  const [diseaseForm, setDiseaseForm] = useState({
    cropType: "",
    fieldName: "all",
    issueText: "",
    imageFile: null
  });
  const [diagnosisResult, setDiagnosisResult] = useState(null);

  const seasonalBounds = useMemo(() => getPeriodBounds("season", month), [month]);
  const [financialForm, setFinancialForm] = useState({
    farmName: "all",
    startDate: toIsoDate(seasonalBounds.start),
    endDate: toIsoDate(seasonalBounds.end)
  });
  const [financialResult, setFinancialResult] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setError("");
    Promise.all([
      getAIData({ region, month, token }),
      getKenyaAdvice({ region, month, token }),
      getFarmData({ region, month, token }),
      getReportsData({ region, month, token }),
      getMarketData({ region, month, token, location: region, sortBy: "trend_desc" })
    ])
      .then(([aiPayload, advicePayload, farmPayload, reportPayload, marketPayload]) => {
        if (isMounted) {
          setAiData(aiPayload);
          setAdvice(advicePayload);
          setFarmData(farmPayload);
          setReportsData(reportPayload);
          setMarketData(marketPayload);
        }
      })
      .catch((caughtError) => {
        if (isMounted) {
          setError(caughtError.message);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [month, region, token]);

  useEffect(() => {
    setAdvisorForm((current) => ({
      ...current,
      location: region,
      season: getSeasonByMonth(month).key
    }));
    const nextBounds = getPeriodBounds("season", month);
    setFinancialForm((current) => ({
      ...current,
      startDate: toIsoDate(nextBounds.start),
      endDate: toIsoDate(nextBounds.end)
    }));
  }, [month, region]);

  const farmOptions = useMemo(() => {
    if (!farmData?.registrations?.length) {
      return [];
    }
    return [...new Set(farmData.registrations.map((item) => item.farmName).filter(Boolean))];
  }, [farmData]);

  const fieldOptions = useMemo(() => {
    if (!farmData?.fields?.length) {
      return [];
    }
    return [...new Set(farmData.fields.map((item) => item.fieldName).filter(Boolean))];
  }, [farmData]);

  const cropOptions = useMemo(() => {
    const source = [
      ...(advice?.crops || []),
      ...(aiData?.recommendations?.map((item) => item.crop) || []),
      ...(farmData?.crops?.map((item) => item.cropName) || []),
      ...(farmData?.harvestRecords?.map((item) => item.cropName) || [])
    ];
    return [...new Set(source.filter(Boolean))];
  }, [advice, aiData, farmData]);

  useEffect(() => {
    if (!cropOptions.length) {
      return;
    }
    setDiseaseForm((current) => ({
      ...current,
      cropType: current.cropType || cropOptions[0]
    }));
  }, [cropOptions]);

  useEffect(() => {
    if (!fieldOptions.length) {
      return;
    }
    setDiseaseForm((current) => ({
      ...current,
      fieldName: current.fieldName === "all" ? fieldOptions[0] : current.fieldName
    }));
  }, [fieldOptions]);

  const priceLookup = useMemo(() => {
    const map = { ...defaultCropPrices };
    if (!marketData?.prices?.length) {
      return map;
    }
    marketData.prices.forEach((row) => {
      const key = normalizeText(row.crop);
      const prices = [parseNumber(row.nairobi), parseNumber(row.kisumu), parseNumber(row.mombasa)].filter((value) => value > 0);
      if (key && prices.length) {
        map[key] = prices.reduce((total, item) => total + item, 0) / prices.length;
      }
    });
    return map;
  }, [marketData]);

  const estimateRevenueForHarvests = (rows) =>
    rows.reduce((total, row) => {
      const quantity = parseNumber(row.quantityHarvested);
      const price = priceLookup[normalizeText(row.cropName)] || 45;
      return total + quantity * price;
    }, 0);

  const computeAreaAcres = (farmName, fieldName) => {
    if (!farmData) {
      return 0;
    }
    if (fieldName !== "all") {
      const selectedField = farmData.fields.find((item) => normalizeText(item.fieldName) === normalizeText(fieldName));
      return selectedField ? toAcres(selectedField.fieldSize, selectedField.sizeUnit) : 0;
    }
    if (farmName !== "all") {
      const selectedFarm = farmData.registrations.find((item) => normalizeText(item.farmName) === normalizeText(farmName));
      return selectedFarm ? toAcres(selectedFarm.farmSize, selectedFarm.sizeUnit) : 0;
    }
    const totalFieldAcres = farmData.fields.reduce((total, item) => total + toAcres(item.fieldSize, item.sizeUnit), 0);
    if (totalFieldAcres > 0) {
      return totalFieldAcres;
    }
    return farmData.registrations.reduce((total, item) => total + toAcres(item.farmSize, item.sizeUnit), 0);
  };

  const onRunPerformance = (event) => {
    event.preventDefault();
    if (!farmData) {
      return;
    }
    const bounds = getPeriodBounds(performanceForm.period, month);
    const filteredHarvests = farmData.harvestRecords.filter(
      (item) =>
        matchesFilter(item.fieldName, performanceForm.fieldName) &&
        matchesFilter(item.cropName, performanceForm.cropName) &&
        inDateRange(item.harvestDate, bounds.start, bounds.end)
    );
    const filteredExpenses = farmData.expenses.filter((item) => inDateRange(item.date, bounds.start, bounds.end));
    const totalHarvest = filteredHarvests.reduce((total, item) => total + parseNumber(item.quantityHarvested), 0);
    const totalExpenses = filteredExpenses.reduce((total, item) => total + parseNumber(item.amount), 0);
    const estimatedRevenue = estimateRevenueForHarvests(filteredHarvests);
    const areaAcres = computeAreaAcres(performanceForm.farmName, performanceForm.fieldName);
    const yieldPerAcre = areaAcres > 0 ? totalHarvest / areaAcres : 0;
    const profit = estimatedRevenue - totalExpenses;

    setPerformanceResult({
      periodLabel: bounds.label,
      recordCount: filteredHarvests.length,
      expenseCount: filteredExpenses.length,
      totalHarvest,
      totalExpenses,
      estimatedRevenue,
      areaAcres,
      yieldPerAcre,
      profit,
      farmFilterNote:
        performanceForm.farmName === "all"
          ? ""
          : "Farm filter currently sets area context; field and financial records are still stored per user."
    });
  };

  const onGenerateRecommendation = async (event) => {
    event.preventDefault();
    if (!aiData || !farmData) {
      return;
    }

    setIsGeneratingAdvisor(true);
    setError("");
    try {
      const locationAdvice =
        normalizeText(advisorForm.location) === normalizeText(region)
          ? advice
          : await getKenyaAdvice({ region: advisorForm.location, month, token });

      const candidateMap = new Map();
      [...locationAdvice.crops, ...aiData.recommendations.map((item) => item.crop), ...cropOptions].forEach((crop) => {
        const key = normalizeText(crop);
        if (key && !candidateMap.has(key)) {
          candidateMap.set(key, crop);
        }
      });

      const plantedCounts = farmData.crops.reduce((accumulator, item) => {
        const key = normalizeText(item.cropName);
        accumulator[key] = (accumulator[key] || 0) + 1;
        return accumulator;
      }, {});

      const aiSet = new Set(aiData.recommendations.map((item) => normalizeText(item.crop)));
      const seasonSet = new Set(locationAdvice.crops.map((item) => normalizeText(item)));
      const soilSet = new Set((soilCropMatch[advisorForm.soilType] || []).map((item) => normalizeText(item)));
      const rainfallSet = new Set((rainfallCropMatch[advisorForm.rainfallLevel] || []).map((item) => normalizeText(item)));
      const sizeSet = new Set((farmSizeCropMatch[advisorForm.farmSize] || []).map((item) => normalizeText(item)));
      const allPrices = Object.values(priceLookup);
      const maxPrice = allPrices.length ? Math.max(...allPrices) : 1;

      const scored = Array.from(candidateMap.entries()).map(([key, crop]) => {
        let score = 0;
        const reasons = [];
        if (soilSet.has(key)) {
          score += 2.5;
          reasons.push(`Soil fit: ${advisorForm.soilType}`);
        }
        if (rainfallSet.has(key)) {
          score += 1.8;
          reasons.push(`Rainfall fit: ${advisorForm.rainfallLevel}`);
        }
        if (seasonSet.has(key)) {
          score += 2.2;
          reasons.push(`Season fit for ${locationAdvice.season}`);
        }
        if (aiSet.has(key)) {
          score += 1.5;
          reasons.push("Matched AI regional recommendation");
        }
        if (sizeSet.has(key)) {
          score += 1.2;
          reasons.push(`Farm size fit: ${advisorForm.farmSize}`);
        }

        const historyCount = plantedCounts[key] || 0;
        if (historyCount === 0) {
          score += 1;
          reasons.push("Supports crop rotation diversity");
        } else if (historyCount <= 2) {
          score += 0.6;
          reasons.push("Already proven in past records");
        } else {
          score -= 0.5;
          reasons.push("Already heavily planted recently");
        }

        const demandPrice = priceLookup[key] || 0;
        const demandScore = (demandPrice / maxPrice) * 2;
        score += demandScore;
        reasons.push(`Market demand signal: ${formatCurrency(demandPrice)}/kg`);

        return {
          crop,
          score,
          reasons: reasons.slice(0, 4)
        };
      });

      scored.sort((a, b) => b.score - a.score);
      setAdvisorResult({
        location: locationAdvice.region,
        season: locationAdvice.season,
        recommendations: scored.slice(0, 4)
      });
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setIsGeneratingAdvisor(false);
    }
  };

  const onDiagnose = async (event) => {
    event.preventDefault();
    setError("");
    setIsDiagnosing(true);
    try {
      const result = await submitPestDetection({
        token,
        region,
        month,
        issue: diseaseForm.issueText,
        cropType: diseaseForm.cropType,
        fieldName: diseaseForm.fieldName === "all" ? "" : diseaseForm.fieldName,
        file: diseaseForm.imageFile
      });
      setDiagnosisResult(result);
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setIsDiagnosing(false);
    }
  };

  const onRunFinancialAnalysis = (event) => {
    event.preventDefault();
    if (!farmData || !reportsData) {
      return;
    }
    const start = parseDate(financialForm.startDate);
    const end = parseDate(financialForm.endDate);
    if (!start || !end || start > end) {
      setError("Please provide a valid date range for financial analysis.");
      return;
    }

    const filteredExpenses = farmData.expenses.filter((item) => inDateRange(item.date, start, end));
    const filteredHarvests = farmData.harvestRecords.filter((item) => inDateRange(item.harvestDate, start, end));
    const totalExpenses = filteredExpenses.reduce((total, item) => total + parseNumber(item.amount), 0);
    const totalRevenue = estimateRevenueForHarvests(filteredHarvests);
    const profit = totalRevenue - totalExpenses;
    const margin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

    const trendMap = new Map();
    const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
    const stop = new Date(end.getFullYear(), end.getMonth(), 1);
    while (cursor <= stop) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
      trendMap.set(key, {
        key,
        label: cursor.toLocaleString("en-KE", { month: "short", year: "numeric" }),
        revenue: 0,
        expenses: 0
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }

    filteredExpenses.forEach((item) => {
      const date = parseDate(item.date);
      if (!date) {
        return;
      }
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const bucket = trendMap.get(key);
      if (bucket) {
        bucket.expenses += parseNumber(item.amount);
      }
    });

    filteredHarvests.forEach((item) => {
      const date = parseDate(item.harvestDate);
      if (!date) {
        return;
      }
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const bucket = trendMap.get(key);
      if (bucket) {
        const quantity = parseNumber(item.quantityHarvested);
        const price = priceLookup[normalizeText(item.cropName)] || 45;
        bucket.revenue += quantity * price;
      }
    });

    const trendRows = Array.from(trendMap.values());
    const peakValue = trendRows.reduce((max, item) => Math.max(max, item.revenue, item.expenses), 1);
    const trendWithScale = trendRows.map((item) => ({
      ...item,
      revenueWidth: Math.max(2, (item.revenue / peakValue) * 100),
      expenseWidth: Math.max(2, (item.expenses / peakValue) * 100)
    }));

    const categoryTotals = filteredExpenses.reduce((accumulator, item) => {
      const key = item.expenseType || "Other";
      accumulator[key] = (accumulator[key] || 0) + parseNumber(item.amount);
      return accumulator;
    }, {});

    const expenseBreakdown = Object.entries(categoryTotals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    setFinancialResult({
      totalRevenue,
      totalExpenses,
      profit,
      margin,
      trendRows: trendWithScale,
      expenseBreakdown,
      storedRevenue: reportsData.summary.revenueAmount || 0,
      farmFilterNote:
        financialForm.farmName === "all"
          ? ""
          : "Farm filter currently applies to reporting context while expenses and harvest records are user-level."
    });
  };

  if (!aiData || !advice || !farmData || !reportsData || !marketData) {
    if (error) {
      return <section className="panel error-panel">{error}</section>;
    }
    return <section className="panel loading-panel">Loading AI analysis modules...</section>;
  }

  const diseaseDetails = diagnosisResult ? buildDiseaseDetails(diagnosisResult) : null;

  return (
    <section className="page-grid">
      {error ? <section className="panel error-panel">{error}</section> : null}

      <article className="panel">
        <div className="panel-heading">
          <h3>AI Analysis Workspace</h3>
          <span className="chip chip-live">Live API</span>
        </div>
        <p className="panel-note">
          Run field analysis with dropdown filters, date pickers, and image upload. The modules below cover Farm Performance, Crop
          Advisor, Disease Detection, and Financial Analysis.
        </p>
        <div className="tag-list">
          <span>Farm Performance</span>
          <span>Crop Advisor</span>
          <span>Disease Detection</span>
          <span>Expense vs Profit</span>
        </div>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>1) Farm Performance Analysis</h3>
          <span className="chip">Analytics</span>
        </div>
        <form className="analysis-form-grid" onSubmit={onRunPerformance}>
          <label>
            Select Farm
            <select
              value={performanceForm.farmName}
              onChange={(event) => setPerformanceForm((current) => ({ ...current, farmName: event.target.value }))}
            >
              <option value="all">All Farms</option>
              {farmOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Select Field
            <select
              value={performanceForm.fieldName}
              onChange={(event) => setPerformanceForm((current) => ({ ...current, fieldName: event.target.value }))}
            >
              <option value="all">All Fields</option>
              {fieldOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Select Crop
            <select
              value={performanceForm.cropName}
              onChange={(event) => setPerformanceForm((current) => ({ ...current, cropName: event.target.value }))}
            >
              <option value="all">All Crops</option>
              {cropOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Select Period
            <select value={performanceForm.period} onChange={(event) => setPerformanceForm((current) => ({ ...current, period: event.target.value }))}>
              {periodOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Run Analysis</button>
        </form>

        {performanceResult ? (
          <>
            <div className="analysis-metric-grid">
              <div>
                <p className="small-label">Yield per Acre</p>
                <h4>{performanceResult.yieldPerAcre.toFixed(2)} units/acre</h4>
              </div>
              <div>
                <p className="small-label">Total Harvest</p>
                <h4>{performanceResult.totalHarvest.toFixed(2)} units</h4>
              </div>
              <div>
                <p className="small-label">Expenses</p>
                <h4>{formatCurrency(performanceResult.totalExpenses)}</h4>
              </div>
              <div>
                <p className="small-label">Profit</p>
                <h4 className={performanceResult.profit >= 0 ? "metric-positive" : "metric-negative"}>
                  {formatCurrency(performanceResult.profit)}
                </h4>
              </div>
            </div>

            <div className="analysis-chart-grid">
              <div className="analysis-chart-card">
                <p className="small-label">Yield Chart</p>
                <div className="bar-track">
                  <div
                    className="bar-fill tone-emerald"
                    style={{
                      width: `${Math.max(5, Math.min(100, (performanceResult.yieldPerAcre / 100) * 100))}%`
                    }}
                  />
                </div>
              </div>
              <div className="analysis-chart-card">
                <p className="small-label">Expense Chart</p>
                <div className="bar-track">
                  <div
                    className="bar-fill tone-rose"
                    style={{
                      width: `${Math.max(5, Math.min(100, (performanceResult.totalExpenses / 300000) * 100))}%`
                    }}
                  />
                </div>
              </div>
              <div className="analysis-chart-card">
                <p className="small-label">Profit Summary</p>
                <p className="panel-note">
                  Period: {performanceResult.periodLabel}. Harvest records: {performanceResult.recordCount}. Expense records: {" "}
                  {performanceResult.expenseCount}.
                </p>
              </div>
            </div>
            {performanceResult.farmFilterNote ? <p className="muted-text">{performanceResult.farmFilterNote}</p> : null}
          </>
        ) : (
          <div className="upload-box">
            <p>Select filters and run analysis to calculate yield per acre, harvest, expenses, and profit.</p>
          </div>
        )}
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>2) Crop Recommendation Analysis</h3>
          <span className="chip">Crop Advisor</span>
        </div>
        <form className="analysis-form-grid" onSubmit={onGenerateRecommendation}>
          <label>
            Soil Type
            <select value={advisorForm.soilType} onChange={(event) => setAdvisorForm((current) => ({ ...current, soilType: event.target.value }))}>
              {soilTypeOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Rainfall Level
            <select
              value={advisorForm.rainfallLevel}
              onChange={(event) => setAdvisorForm((current) => ({ ...current, rainfallLevel: event.target.value }))}
            >
              {rainfallLevelOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Season
            <select value={advisorForm.season} onChange={(event) => setAdvisorForm((current) => ({ ...current, season: event.target.value }))}>
              {seasonOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Farm Size
            <select value={advisorForm.farmSize} onChange={(event) => setAdvisorForm((current) => ({ ...current, farmSize: event.target.value }))}>
              {farmSizeOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Location
            <select value={advisorForm.location} onChange={(event) => setAdvisorForm((current) => ({ ...current, location: event.target.value }))}>
              {kenyaRegions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={isGeneratingAdvisor}>
            {isGeneratingAdvisor ? "Generating..." : "Generate Recommendation"}
          </button>
        </form>

        {advisorResult ? (
          <>
            <p className="panel-note">
              Compared inputs against soil type, climate, previous crop data, and market demand for {advisorResult.location} ({" "}
              {advisorResult.season}).
            </p>
            <div className="recommendation-list">
              {advisorResult.recommendations.map((item) => (
                <div className="recommendation-item" key={item.crop}>
                  <h4>{item.crop}</h4>
                  <p>Score: {item.score.toFixed(1)}</p>
                  <ul className="simple-list">
                    {item.reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="upload-box">
            <p>Use the filters above and generate recommendations.</p>
          </div>
        )}
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>3) Pest & Disease Detection Analysis</h3>
          <span className="chip">Disease Detection</span>
        </div>
        <form className="analysis-form-grid" onSubmit={onDiagnose}>
          <label>
            Crop Type
            <select value={diseaseForm.cropType} onChange={(event) => setDiseaseForm((current) => ({ ...current, cropType: event.target.value }))}>
              <option value="">Select crop</option>
              {cropOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Field
            <select value={diseaseForm.fieldName} onChange={(event) => setDiseaseForm((current) => ({ ...current, fieldName: event.target.value }))}>
              <option value="all">Any Field</option>
              {fieldOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Upload Image
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.heic"
              onChange={(event) => setDiseaseForm((current) => ({ ...current, imageFile: event.target.files?.[0] || null }))}
            />
          </label>
          <label>
            Optional notes
            <input
              type="text"
              value={diseaseForm.issueText}
              onChange={(event) => setDiseaseForm((current) => ({ ...current, issueText: event.target.value }))}
              placeholder="Short symptom note (optional)"
            />
          </label>
          <button type="submit" disabled={isDiagnosing}>
            {isDiagnosing ? "Analyzing..." : "Analyze"}
          </button>
        </form>

        {diagnosisResult && diseaseDetails ? (
          <div className="diagnosis-format">
            <p>
              <strong>Disease Detected:</strong> {diseaseDetails.disease}
            </p>
            <p>
              <strong>Symptoms:</strong>
            </p>
            <ul className="simple-list">
              {diseaseDetails.symptoms.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>
              <strong>Recommended Treatment:</strong>
            </p>
            <p>{diseaseDetails.treatment}</p>
            <p className="muted-text">
              Confidence: {diagnosisResult.confidence} | Model: {diagnosisResult.modelName || diagnosisResult.source}
            </p>
          </div>
        ) : (
          <div className="upload-box">
            <p>Upload a leaf image and click Analyze.</p>
          </div>
        )}

        <div className="detection-list">
          {aiData.detections.map((item) => (
            <div className="detection-item" key={item.id}>
              <h4>{item.issue}</h4>
              <strong>{item.confidence}</strong>
              <p>{item.action}</p>
            </div>
          ))}
        </div>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>4) Expense vs Profit Analysis</h3>
          <span className="chip">Financial Analysis</span>
        </div>
        <form className="analysis-form-grid" onSubmit={onRunFinancialAnalysis}>
          <label>
            Farm
            <select value={financialForm.farmName} onChange={(event) => setFinancialForm((current) => ({ ...current, farmName: event.target.value }))}>
              <option value="all">All Farms</option>
              {farmOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Start Date
            <input
              type="date"
              value={financialForm.startDate}
              onChange={(event) => setFinancialForm((current) => ({ ...current, startDate: event.target.value }))}
            />
          </label>
          <label>
            End Date
            <input
              type="date"
              value={financialForm.endDate}
              onChange={(event) => setFinancialForm((current) => ({ ...current, endDate: event.target.value }))}
            />
          </label>
          <button type="submit">Analyze</button>
        </form>

        {financialResult ? (
          <>
            <div className="analysis-metric-grid">
              <div>
                <p className="small-label">Revenue</p>
                <h4>{formatCurrency(financialResult.totalRevenue)}</h4>
              </div>
              <div>
                <p className="small-label">Expenses</p>
                <h4>{formatCurrency(financialResult.totalExpenses)}</h4>
              </div>
              <div>
                <p className="small-label">Profit</p>
                <h4 className={financialResult.profit >= 0 ? "metric-positive" : "metric-negative"}>{formatCurrency(financialResult.profit)}</h4>
              </div>
              <div>
                <p className="small-label">Profit Margin</p>
                <h4>{financialResult.margin.toFixed(1)}%</h4>
              </div>
            </div>

            <div className="analysis-chart-grid">
              <div className="analysis-chart-card">
                <p className="small-label">Revenue Trend</p>
                <div className="financial-trend-list">
                  {financialResult.trendRows.map((item) => (
                    <div className="financial-trend-row" key={item.key}>
                      <span>{item.label}</span>
                      <div className="financial-bars">
                        <div className="bar-track">
                          <div className="bar-fill tone-emerald" style={{ width: `${item.revenueWidth}%` }} />
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill tone-rose" style={{ width: `${item.expenseWidth}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="analysis-chart-card">
                <p className="small-label">Expense Breakdown</p>
                <div className="bar-list">
                  {financialResult.expenseBreakdown.map((item) => {
                    const width = financialResult.totalExpenses > 0 ? (item.amount / financialResult.totalExpenses) * 100 : 0;
                    return (
                      <div className="bar-row" key={item.category}>
                        <span>{item.category}</span>
                        <div className="bar-track">
                          <div className="bar-fill tone-violet" style={{ width: `${Math.max(3, width)}%` }} />
                        </div>
                        <strong>{formatCurrency(item.amount)}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="analysis-chart-card">
                <p className="small-label">Profit Summary</p>
                <p className="panel-note">
                  Revenue trend and expense breakdown are generated from your selected date range. Stored report revenue baseline: {" "}
                  {formatCurrency(financialResult.storedRevenue)}.
                </p>
              </div>
            </div>
            {financialResult.farmFilterNote ? <p className="muted-text">{financialResult.farmFilterNote}</p> : null}
          </>
        ) : (
          <div className="upload-box">
            <p>Select farm and date range, then run financial analysis.</p>
          </div>
        )}
      </article>
    </section>
  );
}
