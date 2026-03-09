import { useEffect, useMemo, useState } from "react";
import { kenyaRegions } from "../data/kenya";
import { getMarketData } from "../services/api";
import { useAuth } from "../state/AuthContext";
import { usePreferences } from "../state/PreferencesContext";

const sortOptions = [
  { value: "trend_desc", label: "Trend: Highest first" },
  { value: "trend_asc", label: "Trend: Lowest first" },
  { value: "best_market_desc", label: "Best market price: Highest first" },
  { value: "nairobi_desc", label: "Nairobi price: Highest first" },
  { value: "kisumu_desc", label: "Kisumu price: Highest first" },
  { value: "mombasa_desc", label: "Mombasa price: Highest first" },
  { value: "crop_desc", label: "Crop: Z-A" }
];

function normalizeRegionText(value) {
  return String(value || "")
    .trim()
    .replace(/\s+county$/i, "")
    .toLowerCase();
}

function resolveRegionInput(value) {
  const normalized = normalizeRegionText(value);
  return kenyaRegions.find((item) => normalizeRegionText(item) === normalized) || "";
}

export default function MarketPage() {
  const { region, month, setRegion } = usePreferences();
  const { token } = useAuth();
  const [marketData, setMarketData] = useState(null);
  const [error, setError] = useState("");
  const [locationInput, setLocationInput] = useState(region);
  const [sortBy, setSortBy] = useState("trend_desc");
  const [appliedLocation, setAppliedLocation] = useState(region);

  const loadMarket = async (locationValue, sortValue) => {
    setError("");
    const data = await getMarketData({
      region,
      month,
      token,
      location: locationValue,
      sortBy: sortValue
    });
    setMarketData(data);
  };

  useEffect(() => {
    setLocationInput(region);
    setAppliedLocation(region);
    loadMarket(region, sortBy).catch((caughtError) => setError(caughtError.message));
  }, [month, region, token]);

  const onApply = async (event) => {
    event.preventDefault();
    const typed = locationInput.trim() || region;
    const normalizedLocation = resolveRegionInput(typed);
    const requestLocation = normalizedLocation || typed || region;

    if (normalizedLocation) {
      setRegion(normalizedLocation);
      setAppliedLocation(normalizedLocation);
    } else {
      setAppliedLocation(requestLocation);
    }

    try {
      await loadMarket(requestLocation, sortBy);
    } catch (caughtError) {
      setError(caughtError.message);
    }
  };

  const marketSummary = useMemo(() => {
    if (!marketData?.trends?.length) {
      return null;
    }
    const top = marketData.trends[0];
    return `${top.crop} currently has the strongest signal in ${top.bestMarket} (${top.bestPrice}).`;
  }, [marketData]);

  if (!marketData) {
    if (error) {
      return <section className="panel error-panel">{error}</section>;
    }
    return <section className="panel loading-panel">Loading market insights...</section>;
  }

  return (
    <section className="page-grid">
      <article className="panel">
        <div className="panel-heading">
          <h3>Market Location + Sort</h3>
          <span className="chip chip-live">Live API</span>
        </div>
        <form className="market-controls" onSubmit={onApply}>
          <label>
            Location / Region
            <input
              list="kenya-regions"
              value={locationInput}
              onChange={(event) => setLocationInput(event.target.value)}
              placeholder="Type county e.g. Kisumu"
            />
          </label>
          <datalist id="kenya-regions">
            {kenyaRegions.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
          <label>
            Sort trends by
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">Apply Filters</button>
        </form>
        {marketSummary ? <p className="panel-note">{marketSummary}</p> : null}
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Daily Market Prices ({appliedLocation})</h3>
          <span className="chip chip-live">Live API</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Crop</th>
              <th>Nairobi</th>
              <th>Kisumu</th>
              <th>Mombasa</th>
              <th>Best Market</th>
            </tr>
          </thead>
          <tbody>
            {marketData.prices.map((row) => (
              <tr key={row.crop}>
                <td>{row.crop}</td>
                <td>{row.nairobi}</td>
                <td>{row.kisumu}</td>
                <td>{row.mombasa}</td>
                <td>{row.bestMarket}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Price Trend Insights</h3>
          <span className="chip">Sorted view</span>
        </div>
        <div className="trend-list">
          {marketData.trends.map((trend) => (
            <div className="trend-item" key={trend.crop}>
              <h4>{trend.crop}</h4>
              <strong>{trend.trend}</strong>
              <p>{trend.insight}</p>
              <p className="muted-text">
                Best market: {trend.bestMarket} ({trend.bestPrice})
              </p>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
