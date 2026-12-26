
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const slots = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner"
];

export default function Dashboard() {
  const [readings, setReadings] = useState([]);
  const [stats, setStats] = useState({});
  const [date, setDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const [form, setForm] = useState({
    reading_date: new Date().toLocaleDateString("en-CA"),
    time_slot: slots[0],
    glucose_value: ""
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reportType, setReportType] = useState("daily");
  const [report, setReport] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  const loadReadings = async () => {
    try {
      const { data } = await api.get("/readings");
      setReadings(Array.isArray(data) ? data : data.readings || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load readings.");
    }
  };

  const loadReport = async () => {
    try {
      const { data } = await api.get(
        `/reports/${reportType}?date=${date}`
      );
      setReport(data);
      setStats(data.stats || {});
    } catch (err) {
      setError(err.response?.data?.message || "Could not load report.");
    }
  };

  useEffect(() => {
    loadReadings();
  }, []);

  useEffect(() => {
    loadReport();
  }, [date, reportType]);

  const submitReading = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await api.put(`/readings/${editingId}`, form);
        setMessage("Reading updated successfully.");
      } else {
        await api.post("/readings", form);
        setMessage("Reading added successfully.");
      }

      setEditingId(null);
      setForm({
        reading_date: date,
        time_slot: slots[0],
        glucose_value: ""
      });

      await loadReadings();
      await loadReport();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save reading.");
    }
  };

  const editReading = (reading) => {
    setEditingId(reading.id);
    setForm({
      reading_date: String(reading.reading_date).slice(0, 10),
      time_slot: reading.time_slot,
      glucose_value: reading.glucose_value
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteReading = async (id) => {
    if (!window.confirm("Delete this reading?")) return;

    try {
      await api.delete(`/readings/${id}`);
      setMessage("Reading deleted.");
      await loadReadings();
      await loadReport();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete reading.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Sweety</h1>
          <p>Blood Glucose Tracker</p>
        </div>
        <button className="logout" onClick={logout}>Logout</button>
      </header>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <section className="panel">
        <h2>{editingId ? "Edit Reading" : "Add Glucose Reading"}</h2>
        <form onSubmit={submitReading} className="reading-form">
          <label>Date</label>
          <input
            type="date"
            required
            value={form.reading_date}
            max={new Date().toLocaleDateString("en-CA")}
            onChange={e => setForm({ ...form, reading_date: e.target.value })}
          />

          <label>Time Slot</label>
          <select
            value={form.time_slot}
            onChange={e => setForm({ ...form, time_slot: e.target.value })}
          >
            {slots.map(slot => <option key={slot}>{slot}</option>)}
          </select>

          <label>Glucose (mg/dL)</label>
          <input
            type="number"
            min="40"
            max="600"
            step="1"
            required
            placeholder="Enter glucose value"
            value={form.glucose_value}
            onChange={e => setForm({ ...form, glucose_value: e.target.value })}
          />

          <button type="submit">
            {editingId ? "Update Reading" : "Add Reading"}
          </button>
          {editingId && (
            <button type="button" className="cancel" onClick={() => {
              setEditingId(null);
              setForm({
                reading_date: date,
                time_slot: slots[0],
                glucose_value: ""
              });
            }}>Cancel Edit</button>
          )}
        </form>
      </section>

      <section className="panel">
        <h2>Glucose Reports</h2>
        <label>Report date</label>
        <input type="date" value={date}
          max={new Date().toLocaleDateString("en-CA")}
          onChange={e => setDate(e.target.value)} />

        <label>Report Type</label>
        <select value={reportType}
          onChange={e => setReportType(e.target.value)}>
          <option value="daily">Daily</option>
          <option value="mtd">Month to Date</option>
          <option value="monthly">Previous Month</option>
        </select>

        <div className="stats">
          <div><span>Highest</span><strong>{stats.highest ?? "—"}</strong></div>
          <div><span>Lowest</span><strong>{stats.lowest ?? "—"}</strong></div>
          <div><span>Average</span><strong>{stats.average ?? "—"}</strong></div>
          <div><span>Readings</span><strong>{stats.count ?? 0}</strong></div>
        </div>

        <h3>Report Readings</h3>
        {report?.readings?.length ? (
          <ul className="reading-list">
            {report.readings.map(r => (
              <li key={r.id}>
                {r.reading_date.slice(0, 10)} | {r.time_slot} | {r.glucose_value} mg/dL
              </li>
            ))}
          </ul>
        ) : <p>No readings found for this report period.</p>}
      </section>

      <section className="panel">
        <h2>Reading History</h2>
        {readings.length === 0 ? <p>No readings added yet.</p> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Time Slot</th><th>Glucose</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {readings.map(r => (
                  <tr key={r.id}>
                    <td>{String(r.reading_date).slice(0, 10)}</td>
                    <td>{r.time_slot}</td>
                    <td>{r.glucose_value} mg/dL</td>
                    <td>
                      <button className="small" onClick={() => editReading(r)}>Edit</button>
                      <button className="small delete" onClick={() => deleteReading(r.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
