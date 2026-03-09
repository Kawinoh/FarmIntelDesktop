import { useEffect, useState } from "react";
import { createReportExpense, getReportsData, setReportRevenue } from "../services/api";
import { useAuth } from "../state/AuthContext";
import { usePreferences } from "../state/PreferencesContext";

const expenseTypeOptions = ["Seeds", "Fertilizer", "Pesticides", "Labor", "Logistics", "Transport", "Equipment", "Other"];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function ReportsPage() {
  const { region, month } = usePreferences();
  const { token } = useAuth();
  const [reports, setReports] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSavingRevenue, setIsSavingRevenue] = useState(false);
  const [isSavingExpense, setIsSavingExpense] = useState(false);
  const [revenueAmount, setRevenueAmount] = useState("");
  const [expenseForm, setExpenseForm] = useState({
    expenseType: "Fertilizer",
    amount: "",
    date: todayIso(),
    description: ""
  });

  const loadReports = async () => {
    setError("");
    const data = await getReportsData({ region, month, token });
    setReports(data);
    setRevenueAmount(String(data.summary.revenueAmount ?? ""));
  };

  useEffect(() => {
    let isMounted = true;
    setError("");
    getReportsData({ region, month, token })
      .then((data) => {
        if (isMounted) {
          setReports(data);
          setRevenueAmount(String(data.summary.revenueAmount ?? ""));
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

  const onSaveRevenue = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSavingRevenue(true);
    try {
      await setReportRevenue(token, revenueAmount);
      await loadReports();
      setNotice("Revenue saved. Profit/Loss recalculated.");
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setIsSavingRevenue(false);
    }
  };

  const onAddExpense = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSavingExpense(true);
    try {
      await createReportExpense(token, expenseForm);
      await loadReports();
      setExpenseForm((current) => ({
        ...current,
        amount: "",
        description: "",
        date: todayIso()
      }));
      setNotice("Expense added. Total expenses updated.");
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setIsSavingExpense(false);
    }
  };

  if (!reports) {
    if (error) {
      return <section className="panel error-panel">{error}</section>;
    }
    return <section className="panel loading-panel">Loading reports...</section>;
  }

  return (
    <section className="page-grid">
      {error ? <section className="panel error-panel">{error}</section> : null}
      {notice ? <section className="panel notice-panel">{notice}</section> : null}

      <article className="panel">
        <div className="panel-heading">
          <h3>Performance Summary</h3>
          <span className="chip chip-live">Live API</span>
        </div>
        <form className="reports-form-grid" onSubmit={onSaveRevenue}>
          <label>
            Revenue (KES)
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={revenueAmount}
              onChange={(event) => setRevenueAmount(event.target.value)}
            />
          </label>
          <button type="submit" disabled={isSavingRevenue}>
            {isSavingRevenue ? "Saving..." : "Save Revenue"}
          </button>
        </form>
        <div className="mini-stat-grid">
          <div>
            <p className="small-label">Revenue</p>
            <h4>{reports.summary.revenue}</h4>
          </div>
          <div>
            <p className="small-label">Expenses</p>
            <h4>{reports.summary.expenses}</h4>
          </div>
          <div>
            <p className="small-label">Profit/Loss</p>
            <h4>{reports.summary.profit}</h4>
          </div>
          <div>
            <p className="small-label">ROI</p>
            <h4>{reports.summary.roi}</h4>
          </div>
        </div>
        <p className={`summary-status ${reports.summary.statusTone}`}>Status: {reports.summary.status}</p>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Expense Breakdown</h3>
          <span className="chip">{reports.breakdown.entries} entries</span>
        </div>
        <form className="reports-form-grid" onSubmit={onAddExpense}>
          <label>
            Expense Type
            <select
              value={expenseForm.expenseType}
              onChange={(event) => setExpenseForm((current) => ({ ...current, expenseType: event.target.value }))}
            >
              {expenseTypeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label>
            Amount (KES)
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={expenseForm.amount}
              onChange={(event) => setExpenseForm((current) => ({ ...current, amount: event.target.value }))}
            />
          </label>
          <label>
            Date
            <input
              type="date"
              value={expenseForm.date}
              onChange={(event) => setExpenseForm((current) => ({ ...current, date: event.target.value }))}
            />
          </label>
          <label>
            Description
            <input
              type="text"
              value={expenseForm.description}
              onChange={(event) => setExpenseForm((current) => ({ ...current, description: event.target.value }))}
              placeholder="Optional"
            />
          </label>
          <button type="submit" disabled={isSavingExpense}>
            {isSavingExpense ? "Saving..." : "Add Expense"}
          </button>
        </form>

        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {reports.breakdown.items.map((item) => (
              <tr key={item.category}>
                <td>{item.category}</td>
                <td>{item.amount}</td>
              </tr>
            ))}
            {reports.breakdown.items.length === 0 ? (
              <tr>
                <td colSpan="2" className="muted-text">
                  No expenses added yet.
                </td>
              </tr>
            ) : null}
            <tr>
              <td>
                <strong>Total Expenses</strong>
              </td>
              <td>
                <strong>{reports.breakdown.total}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </article>
    </section>
  );
}
