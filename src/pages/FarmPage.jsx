import { useEffect, useMemo, useState } from "react";
import { getSeasonByMonth, kenyaRegions } from "../data/kenya";
import {
  createCropRecord,
  createExpenseRecord,
  createFarmRegistration,
  createFieldPlot,
  createHarvestRecord,
  createInputUsageRecord,
  createPlantingSchedule,
  getFarmData,
  getKenyaAdvice
} from "../services/api";
import { useAuth } from "../state/AuthContext";
import { usePreferences } from "../state/PreferencesContext";

const soilTypes = ["Loamy", "Clay", "Sandy", "Silty", "Black cotton", "Mixed"];
const irrigationTypes = ["Rain-fed", "Drip", "Sprinkler", "Furrow", "Manual", "None"];
const expenseTypes = ["Fertilizer", "Labor", "Seeds", "Pesticide", "Transport", "Equipment", "Other"];
const inputTypes = ["Fertilizer", "Pesticide", "Seeds", "Chemical", "Other"];

export default function FarmPage() {
  const { region, month } = usePreferences();
  const { token } = useAuth();

  const [farmData, setFarmData] = useState(null);
  const [advice, setAdvice] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSaving, setIsSaving] = useState("");

  const [farmForm, setFarmForm] = useState({
    farmName: "",
    location: region,
    farmSize: "",
    sizeUnit: "acres",
    soilType: "Loamy",
    irrigationType: "Rain-fed"
  });
  const [fieldForm, setFieldForm] = useState({
    fieldName: "",
    fieldSize: "",
    sizeUnit: "acres",
    soilType: "Loamy",
    cropAssigned: ""
  });
  const [cropForm, setCropForm] = useState({
    cropName: "",
    variety: "",
    plantingDate: "",
    expectedHarvestDate: "",
    fieldName: ""
  });
  const [plantingForm, setPlantingForm] = useState({
    cropName: "",
    fieldName: "",
    plantingDate: "",
    seedQuantity: "",
    fertilizerUsed: ""
  });
  const [harvestForm, setHarvestForm] = useState({
    cropName: "",
    quantityHarvested: "",
    harvestDate: "",
    fieldName: ""
  });
  const [expenseForm, setExpenseForm] = useState({
    expenseType: "Fertilizer",
    amount: "",
    date: "",
    description: ""
  });
  const [inputForm, setInputForm] = useState({
    inputType: "Fertilizer",
    inputName: "",
    quantity: "",
    date: ""
  });

  const loadData = async () => {
    setError("");
    const [farmPayload, advicePayload] = await Promise.all([
      getFarmData({ region, month, token }),
      getKenyaAdvice({ region, month, token })
    ]);
    setFarmData(farmPayload);
    setAdvice(advicePayload);
  };

  useEffect(() => {
    let isMounted = true;
    setError("");
    Promise.all([getFarmData({ region, month, token }), getKenyaAdvice({ region, month, token })])
      .then(([farmPayload, advicePayload]) => {
        if (isMounted) {
          setFarmData(farmPayload);
          setAdvice(advicePayload);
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
    setFarmForm((current) => ({ ...current, location: region }));
  }, [region]);

  const fieldNames = useMemo(() => {
    if (!farmData?.fields?.length) {
      return [];
    }
    return [...new Set(farmData.fields.map((item) => item.fieldName).filter(Boolean))];
  }, [farmData]);

  const cropNames = useMemo(() => {
    const source = [
      ...(advice?.crops || []),
      ...(farmData?.crops?.map((item) => item.cropName) || []),
      ...(farmData?.plantingSchedules?.map((item) => item.cropName) || [])
    ];
    return [...new Set(source.filter(Boolean))];
  }, [advice, farmData]);

  useEffect(() => {
    if (!fieldNames.length) {
      return;
    }
    setCropForm((current) => (current.fieldName ? current : { ...current, fieldName: fieldNames[0] }));
    setPlantingForm((current) => (current.fieldName ? current : { ...current, fieldName: fieldNames[0] }));
    setHarvestForm((current) => (current.fieldName ? current : { ...current, fieldName: fieldNames[0] }));
  }, [fieldNames]);

  useEffect(() => {
    if (!cropNames.length) {
      return;
    }
    setCropForm((current) => (current.cropName ? current : { ...current, cropName: cropNames[0] }));
    setPlantingForm((current) => (current.cropName ? current : { ...current, cropName: cropNames[0] }));
    setHarvestForm((current) => (current.cropName ? current : { ...current, cropName: cropNames[0] }));
    setFieldForm((current) => (current.cropAssigned ? current : { ...current, cropAssigned: cropNames[0] }));
  }, [cropNames]);

  const submitEntity = async (key, action, resetFn) => {
    setError("");
    setNotice("");
    setIsSaving(key);
    try {
      await action();
      await loadData();
      resetFn();
      setNotice("Record saved successfully.");
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setIsSaving("");
    }
  };

  if (!farmData || !advice) {
    if (error) {
      return <section className="panel error-panel">{error}</section>;
    }
    return <section className="panel loading-panel">Loading farm operations...</section>;
  }

  return (
    <section className="page-grid">
      {error ? <section className="panel error-panel">{error}</section> : null}
      {notice ? <section className="panel notice-panel">{notice}</section> : null}

      <article className="panel">
        <div className="panel-heading">
          <h3>Farm Overview</h3>
          <span className="chip chip-live">Live API</span>
        </div>
        <div className="mini-stat-grid">
          <div>
            <p className="small-label">Active Plots</p>
            <h4>{farmData.overview.activePlots}</h4>
          </div>
          <div>
            <p className="small-label">Planting Tasks</p>
            <h4>{farmData.overview.plantingTasks}</h4>
          </div>
          <div>
            <p className="small-label">Input Stock</p>
            <h4>{farmData.overview.inputStockHealth}</h4>
          </div>
          <div>
            <p className="small-label">Irrigation</p>
            <h4>{farmData.overview.irrigationStatus}</h4>
          </div>
        </div>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Region Crop + Pest Planner ({region})</h3>
          <span className="chip">{getSeasonByMonth(month).label}</span>
        </div>
        <p className="panel-note">{advice.conditions}</p>
        <p className="small-label">Recommended Crops</p>
        <div className="tag-list">
          {advice.crops.map((crop) => (
            <span key={crop}>{crop}</span>
          ))}
        </div>
        <p className="small-label farm-subhead">Pest Risks</p>
        <div className="tag-list pest-tags">
          {advice.pests.map((pest) => (
            <span key={pest}>{pest}</span>
          ))}
        </div>
        <p className="panel-note">{advice.marketAdvice}</p>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Farm Registration</h3>
          <span className="chip">{farmData.registrations.length} farms</span>
        </div>
        <form
          className="module-form"
          onSubmit={(event) => {
            event.preventDefault();
            submitEntity(
              "farm",
              () => createFarmRegistration(token, farmForm),
              () =>
                setFarmForm((current) => ({
                  ...current,
                  farmName: "",
                  farmSize: ""
                }))
            );
          }}
        >
          <label>
            Farm name
            <input
              type="text"
              required
              value={farmForm.farmName}
              onChange={(event) => setFarmForm((current) => ({ ...current, farmName: event.target.value }))}
            />
          </label>
          <label>
            Location
            <select
              value={farmForm.location}
              onChange={(event) => setFarmForm((current) => ({ ...current, location: event.target.value }))}
            >
              {kenyaRegions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Farm size
            <input
              type="number"
              min="0"
              step="0.1"
              required
              value={farmForm.farmSize}
              onChange={(event) => setFarmForm((current) => ({ ...current, farmSize: event.target.value }))}
            />
          </label>
          <label>
            Unit
            <select value={farmForm.sizeUnit} onChange={(event) => setFarmForm((current) => ({ ...current, sizeUnit: event.target.value }))}>
              <option value="acres">Acres</option>
              <option value="hectares">Hectares</option>
            </select>
          </label>
          <label>
            Soil type
            <select value={farmForm.soilType} onChange={(event) => setFarmForm((current) => ({ ...current, soilType: event.target.value }))}>
              {soilTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Irrigation
            <select
              value={farmForm.irrigationType}
              onChange={(event) => setFarmForm((current) => ({ ...current, irrigationType: event.target.value }))}
            >
              {irrigationTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={isSaving === "farm"}>
            {isSaving === "farm" ? "Saving..." : "Save Farm"}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Farm</th>
              <th>Location</th>
              <th>Size</th>
              <th>Soil</th>
              <th>Irrigation</th>
            </tr>
          </thead>
          <tbody>
            {farmData.registrations.map((item) => (
              <tr key={item.id}>
                <td>{item.farmName}</td>
                <td>{item.location}</td>
                <td>
                  {item.farmSize} {item.sizeUnit}
                </td>
                <td>{item.soilType}</td>
                <td>{item.irrigationType}</td>
              </tr>
            ))}
            {farmData.registrations.length === 0 ? (
              <tr>
                <td colSpan="5" className="muted-text">
                  No farm registrations yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Field / Plot Management</h3>
          <span className="chip">{farmData.fields.length} fields</span>
        </div>
        <form
          className="module-form"
          onSubmit={(event) => {
            event.preventDefault();
            submitEntity(
              "field",
              () => createFieldPlot(token, fieldForm),
              () =>
                setFieldForm((current) => ({
                  ...current,
                  fieldName: "",
                  fieldSize: ""
                }))
            );
          }}
        >
          <label>
            Field name
            <input
              type="text"
              required
              value={fieldForm.fieldName}
              onChange={(event) => setFieldForm((current) => ({ ...current, fieldName: event.target.value }))}
            />
          </label>
          <label>
            Field size
            <input
              type="number"
              min="0"
              step="0.1"
              required
              value={fieldForm.fieldSize}
              onChange={(event) => setFieldForm((current) => ({ ...current, fieldSize: event.target.value }))}
            />
          </label>
          <label>
            Unit
            <select value={fieldForm.sizeUnit} onChange={(event) => setFieldForm((current) => ({ ...current, sizeUnit: event.target.value }))}>
              <option value="acres">Acres</option>
              <option value="hectares">Hectares</option>
            </select>
          </label>
          <label>
            Soil type
            <select value={fieldForm.soilType} onChange={(event) => setFieldForm((current) => ({ ...current, soilType: event.target.value }))}>
              {soilTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Crop assigned
            <input
              list="farm-crops-list"
              value={fieldForm.cropAssigned}
              onChange={(event) => setFieldForm((current) => ({ ...current, cropAssigned: event.target.value }))}
            />
          </label>
          <button type="submit" disabled={isSaving === "field"}>
            {isSaving === "field" ? "Saving..." : "Save Field"}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Size</th>
              <th>Soil</th>
              <th>Crop</th>
            </tr>
          </thead>
          <tbody>
            {farmData.fields.map((item) => (
              <tr key={item.id}>
                <td>{item.fieldName}</td>
                <td>
                  {item.fieldSize} {item.sizeUnit}
                </td>
                <td>{item.soilType}</td>
                <td>{item.cropAssigned || "-"}</td>
              </tr>
            ))}
            {farmData.fields.length === 0 ? (
              <tr>
                <td colSpan="4" className="muted-text">
                  No fields created yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Crop Records</h3>
          <span className="chip">{farmData.crops.length} records</span>
        </div>
        <form
          className="module-form"
          onSubmit={(event) => {
            event.preventDefault();
            submitEntity(
              "crop",
              () => createCropRecord(token, cropForm),
              () =>
                setCropForm((current) => ({
                  ...current,
                  variety: "",
                  plantingDate: "",
                  expectedHarvestDate: ""
                }))
            );
          }}
        >
          <label>
            Crop name
            <input
              list="farm-crops-list"
              required
              value={cropForm.cropName}
              onChange={(event) => setCropForm((current) => ({ ...current, cropName: event.target.value }))}
            />
          </label>
          <label>
            Variety
            <input
              type="text"
              value={cropForm.variety}
              onChange={(event) => setCropForm((current) => ({ ...current, variety: event.target.value }))}
            />
          </label>
          <label>
            Planting date
            <input
              type="date"
              required
              value={cropForm.plantingDate}
              onChange={(event) => setCropForm((current) => ({ ...current, plantingDate: event.target.value }))}
            />
          </label>
          <label>
            Expected harvest
            <input
              type="date"
              required
              value={cropForm.expectedHarvestDate}
              onChange={(event) => setCropForm((current) => ({ ...current, expectedHarvestDate: event.target.value }))}
            />
          </label>
          <label>
            Field
            <select
              required
              value={cropForm.fieldName}
              onChange={(event) => setCropForm((current) => ({ ...current, fieldName: event.target.value }))}
            >
              <option value="">Select field</option>
              {fieldNames.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={isSaving === "crop"}>
            {isSaving === "crop" ? "Saving..." : "Save Crop Record"}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Crop</th>
              <th>Variety</th>
              <th>Field</th>
              <th>Planting</th>
              <th>Expected Harvest</th>
            </tr>
          </thead>
          <tbody>
            {farmData.crops.map((item) => (
              <tr key={item.id}>
                <td>{item.cropName}</td>
                <td>{item.variety || "-"}</td>
                <td>{item.fieldName}</td>
                <td>{item.plantingDate}</td>
                <td>{item.expectedHarvestDate}</td>
              </tr>
            ))}
            {farmData.crops.length === 0 ? (
              <tr>
                <td colSpan="5" className="muted-text">
                  No crop records yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Planting Schedules</h3>
          <span className="chip">{farmData.plantingSchedules.length} schedules</span>
        </div>
        <form
          className="module-form"
          onSubmit={(event) => {
            event.preventDefault();
            submitEntity(
              "planting",
              () => createPlantingSchedule(token, plantingForm),
              () =>
                setPlantingForm((current) => ({
                  ...current,
                  plantingDate: "",
                  seedQuantity: "",
                  fertilizerUsed: ""
                }))
            );
          }}
        >
          <label>
            Crop
            <input
              list="farm-crops-list"
              required
              value={plantingForm.cropName}
              onChange={(event) => setPlantingForm((current) => ({ ...current, cropName: event.target.value }))}
            />
          </label>
          <label>
            Field
            <select
              required
              value={plantingForm.fieldName}
              onChange={(event) => setPlantingForm((current) => ({ ...current, fieldName: event.target.value }))}
            >
              <option value="">Select field</option>
              {fieldNames.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Planting date
            <input
              type="date"
              required
              value={plantingForm.plantingDate}
              onChange={(event) => setPlantingForm((current) => ({ ...current, plantingDate: event.target.value }))}
            />
          </label>
          <label>
            Seed quantity
            <input
              type="text"
              required
              value={plantingForm.seedQuantity}
              onChange={(event) => setPlantingForm((current) => ({ ...current, seedQuantity: event.target.value }))}
            />
          </label>
          <label>
            Fertilizer used
            <input
              type="text"
              value={plantingForm.fertilizerUsed}
              onChange={(event) => setPlantingForm((current) => ({ ...current, fertilizerUsed: event.target.value }))}
            />
          </label>
          <button type="submit" disabled={isSaving === "planting"}>
            {isSaving === "planting" ? "Saving..." : "Save Planting"}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Crop</th>
              <th>Field</th>
              <th>Planting Date</th>
              <th>Seed Quantity</th>
              <th>Fertilizer</th>
            </tr>
          </thead>
          <tbody>
            {farmData.plantingSchedules.map((item) => (
              <tr key={item.id}>
                <td>{item.cropName}</td>
                <td>{item.fieldName}</td>
                <td>{item.plantingDate}</td>
                <td>{item.seedQuantity}</td>
                <td>{item.fertilizerUsed || "-"}</td>
              </tr>
            ))}
            {farmData.plantingSchedules.length === 0 ? (
              <tr>
                <td colSpan="5" className="muted-text">
                  No planting schedules yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Harvest Records</h3>
          <span className="chip">{farmData.harvestRecords.length} harvests</span>
        </div>
        <form
          className="module-form"
          onSubmit={(event) => {
            event.preventDefault();
            submitEntity(
              "harvest",
              () => createHarvestRecord(token, harvestForm),
              () =>
                setHarvestForm((current) => ({
                  ...current,
                  quantityHarvested: "",
                  harvestDate: ""
                }))
            );
          }}
        >
          <label>
            Crop harvested
            <input
              list="farm-crops-list"
              required
              value={harvestForm.cropName}
              onChange={(event) => setHarvestForm((current) => ({ ...current, cropName: event.target.value }))}
            />
          </label>
          <label>
            Quantity harvested
            <input
              type="text"
              required
              value={harvestForm.quantityHarvested}
              onChange={(event) => setHarvestForm((current) => ({ ...current, quantityHarvested: event.target.value }))}
            />
          </label>
          <label>
            Harvest date
            <input
              type="date"
              required
              value={harvestForm.harvestDate}
              onChange={(event) => setHarvestForm((current) => ({ ...current, harvestDate: event.target.value }))}
            />
          </label>
          <label>
            Field
            <select
              required
              value={harvestForm.fieldName}
              onChange={(event) => setHarvestForm((current) => ({ ...current, fieldName: event.target.value }))}
            >
              <option value="">Select field</option>
              {fieldNames.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={isSaving === "harvest"}>
            {isSaving === "harvest" ? "Saving..." : "Save Harvest"}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Crop</th>
              <th>Field</th>
              <th>Quantity</th>
              <th>Harvest Date</th>
            </tr>
          </thead>
          <tbody>
            {farmData.harvestRecords.map((item) => (
              <tr key={item.id}>
                <td>{item.cropName}</td>
                <td>{item.fieldName}</td>
                <td>{item.quantityHarvested}</td>
                <td>{item.harvestDate}</td>
              </tr>
            ))}
            {farmData.harvestRecords.length === 0 ? (
              <tr>
                <td colSpan="4" className="muted-text">
                  No harvest records yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Farm Expenses</h3>
          <span className="chip">{farmData.expenses.length} expenses</span>
        </div>
        <form
          className="module-form"
          onSubmit={(event) => {
            event.preventDefault();
            submitEntity(
              "expense",
              () => createExpenseRecord(token, expenseForm),
              () =>
                setExpenseForm((current) => ({
                  ...current,
                  amount: "",
                  date: "",
                  description: ""
                }))
            );
          }}
        >
          <label>
            Expense type
            <select value={expenseForm.expenseType} onChange={(event) => setExpenseForm((current) => ({ ...current, expenseType: event.target.value }))}>
              {expenseTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Amount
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
              required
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
            />
          </label>
          <button type="submit" disabled={isSaving === "expense"}>
            {isSaving === "expense" ? "Saving..." : "Save Expense"}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {farmData.expenses.map((item) => (
              <tr key={item.id}>
                <td>{item.expenseType}</td>
                <td>{item.amount}</td>
                <td>{item.date}</td>
                <td>{item.description || "-"}</td>
              </tr>
            ))}
            {farmData.expenses.length === 0 ? (
              <tr>
                <td colSpan="4" className="muted-text">
                  No expense records yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Input Usage Tracking</h3>
          <span className="chip">{farmData.inputUsage.length} records</span>
        </div>
        <form
          className="module-form"
          onSubmit={(event) => {
            event.preventDefault();
            submitEntity(
              "input",
              () => createInputUsageRecord(token, inputForm),
              () =>
                setInputForm((current) => ({
                  ...current,
                  inputName: "",
                  quantity: "",
                  date: ""
                }))
            );
          }}
        >
          <label>
            Input type
            <select value={inputForm.inputType} onChange={(event) => setInputForm((current) => ({ ...current, inputType: event.target.value }))}>
              {inputTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Input name
            <input
              type="text"
              required
              value={inputForm.inputName}
              onChange={(event) => setInputForm((current) => ({ ...current, inputName: event.target.value }))}
            />
          </label>
          <label>
            Quantity
            <input
              type="text"
              required
              value={inputForm.quantity}
              onChange={(event) => setInputForm((current) => ({ ...current, quantity: event.target.value }))}
            />
          </label>
          <label>
            Date
            <input
              type="date"
              required
              value={inputForm.date}
              onChange={(event) => setInputForm((current) => ({ ...current, date: event.target.value }))}
            />
          </label>
          <button type="submit" disabled={isSaving === "input"}>
            {isSaving === "input" ? "Saving..." : "Save Input Usage"}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Input Type</th>
              <th>Name</th>
              <th>Quantity</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {farmData.inputUsage.map((item) => (
              <tr key={item.id}>
                <td>{item.inputType}</td>
                <td>{item.inputName}</td>
                <td>{item.quantity}</td>
                <td>{item.date}</td>
              </tr>
            ))}
            {farmData.inputUsage.length === 0 ? (
              <tr>
                <td colSpan="4" className="muted-text">
                  No input usage records yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="panel">
        <div className="panel-heading">
          <h3>Region Activities ({region})</h3>
          <span className="chip">Month {month}</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Period</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {farmData.activities.map((activity) => (
              <tr key={activity.id}>
                <td>{activity.task}</td>
                <td>{activity.period}</td>
                <td>{activity.priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>

      <datalist id="farm-crops-list">
        {cropNames.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
    </section>
  );
}
