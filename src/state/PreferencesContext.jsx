import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getSeasonByMonth, kenyaRegions } from "../data/kenya";

const PREF_STORAGE_KEY = "farmintel_preferences_v1";
const defaultRegion = "Nairobi";
const defaultMonth = new Date().getMonth() + 1;
const PreferencesContext = createContext(null);

function readStoredPreferences() {
  try {
    const raw = localStorage.getItem(PREF_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function normalizeRegionText(value) {
  return String(value || "")
    .trim()
    .replace(/\s+county$/i, "")
    .toLowerCase();
}

function sanitizeRegion(region) {
  const normalized = normalizeRegionText(region);
  const match = kenyaRegions.find((item) => normalizeRegionText(item) === normalized);
  return match || defaultRegion;
}

function sanitizeMonth(month) {
  const parsed = Number(month);
  return parsed >= 1 && parsed <= 12 ? parsed : defaultMonth;
}

export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(() => {
    const saved = readStoredPreferences();
    return {
      region: sanitizeRegion(saved?.region),
      month: sanitizeMonth(saved?.month)
    };
  });

  useEffect(() => {
    localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences]);

  const setRegion = (region) => {
    setPreferences((current) => ({ ...current, region: sanitizeRegion(region) }));
  };

  const setMonth = (month) => {
    setPreferences((current) => ({ ...current, month: sanitizeMonth(month) }));
  };

  const value = useMemo(
    () => ({
      ...preferences,
      season: getSeasonByMonth(preferences.month),
      setRegion,
      setMonth
    }),
    [preferences]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }
  return context;
}
