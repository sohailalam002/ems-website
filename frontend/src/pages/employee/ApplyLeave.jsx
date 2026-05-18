import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Spinner from "../../components/Spinner";
import { toast } from "react-toastify";

const leaveTypes = ["sick", "casual", "earned", "maternity", "other"];

const ApplyLeave = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    leaveType: "sick",
    reason: "",
    startDate: "",
    endDate: "",
  });
  const [errors, setErrors] = useState({});

  const fetchLeaves = async () => {
    try {
      const { data } = await API.get("leaves/my");
      setLeaves(data);
    } catch {
      toast.error("Failed to load leaves");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeaves(); }, []);

  const validate = () => {
    const errs = {};
    if (!form.reason.trim()) errs.reason = "Reason is required";
    if (!form.startDate) errs.startDate = "Start date is required";
    if (!form.endDate) errs.endDate = "End date is required";
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      errs.endDate = "End date must be after start date";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await API.post("leaves", form);
      toast.success("Leave application submitted!");
      setForm({ leaveType: "sick", reason: "", startDate: "", endDate: "" });
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate days between selected dates
  const calcDays = () => {
    if (form.startDate && form.endDate) {
      const diff = new Date(form.endDate) - new Date(form.startDate);
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
      return days > 0 ? days : 0;
    }
    return 0;
  };

  const statusBadge = (s) => {
    const map = { pending: "badge-orange", approved: "badge-green", rejected: "badge-red" };
    return <span className={`badge ${map[s]}`}>{s}</span>;
  };

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Leave Management</h1>
            <p className="page-subtitle">Apply for leave and track your requests</p>
          </div>
        </div>

        {/* Apply Form */}
        <div className="card">
          <h2 className="card-title">Apply for Leave</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Leave Type *</label>
                <select className="form-input" value={form.leaveType}
                  onChange={(e) => setForm({ ...form, leaveType: e.target.value })}>
                  {leaveTypes.map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)} Leave</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Reason *</label>
                <input className={`form-input ${errors.reason ? "input-error" : ""}`}
                  placeholder="Brief reason for leave"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })} />
                {errors.reason && <span className="error-msg">{errors.reason}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Start Date *</label>
                <input type="date" className={`form-input ${errors.startDate ? "input-error" : ""}`}
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                {errors.startDate && <span className="error-msg">{errors.startDate}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">End Date *</label>
                <input type="date" className={`form-input ${errors.endDate ? "input-error" : ""}`}
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                {errors.endDate && <span className="error-msg">{errors.endDate}</span>}
              </div>
            </div>

            {calcDays() > 0 && (
              <div className="info-box">
                📅 Duration: <strong>{calcDays()} day{calcDays() > 1 ? "s" : ""}</strong>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Leave Application"}
            </button>
          </form>
        </div>

        {/* Leave History */}
        <h2 className="section-title" style={{ marginTop: "2rem" }}>My Leave History</h2>
        {loading ? <Spinner /> : (
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th><th>Reason</th><th>Start</th><th>End</th>
                  <th>Days</th><th>Status</th><th>Paid</th><th>Admin Remark</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr><td colSpan="8" className="no-data">No leave requests yet</td></tr>
                ) : leaves.map((l) => (
                  <tr key={l._id}>
                    <td><span className="badge badge-blue">{l.leaveType}</span></td>
                    <td>{l.reason}</td>
                    <td>{new Date(l.startDate).toLocaleDateString()}</td>
                    <td>{new Date(l.endDate).toLocaleDateString()}</td>
                    <td><strong>{l.totalDays}</strong></td>
                    <td>{statusBadge(l.status)}</td>
                    <td>
                      {l.status === "approved"
                        ? <span className={`badge ${l.isPaid ? "badge-green" : "badge-red"}`}>{l.isPaid ? "Paid" : "Unpaid"}</span>
                        : "—"}
                    </td>
                    <td>{l.adminRemark || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default ApplyLeave;
