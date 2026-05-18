import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Spinner from "../../components/Spinner";
import { toast } from "react-toastify";

const months = [
  { value: 1, label: "January" }, { value: 2, label: "February" }, { value: 3, label: "March" },
  { value: 4, label: "April" }, { value: 5, label: "May" }, { value: 6, label: "June" },
  { value: 7, label: "July" }, { value: 8, label: "August" }, { value: 9, label: "September" },
  { value: 10, label: "October" }, { value: 11, label: "November" }, { value: 12, label: "December" },
];

const GenerateSalary = () => {
  const [employees, setEmployees] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [form, setForm] = useState({
    employeeId: "",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, salRes] = await Promise.all([
        API.get("employees"),
        API.get("salary"),
      ]);
      setEmployees(empRes.data);
      setSalaries(salRes.data);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.employeeId) { toast.warning("Please select an employee"); return; }
    setGenerating(true);
    try {
      const { data } = await API.post("salary/generate", form);
      toast.success(`Salary generated! Net: ₹${data.netSalary.toLocaleString()}`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = async (id, empName) => {
    try {
      const res = await API.get(`salary/${id}/pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `payslip_${empName}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("PDF download failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this salary record?")) return;
    try {
      await API.delete(`salary/${id}`);
      toast.success("Record deleted");
      fetchData();
    } catch {
      toast.error("Delete failed");
    }
  };

  const monthName = (m) => months.find((x) => x.value === m)?.label || m;

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Salary Generation</h1>
            <p className="page-subtitle">Generate and manage monthly salaries</p>
          </div>
        </div>

        {/* Generate Form */}
        <div className="card">
          <h2 className="card-title">Generate Monthly Salary</h2>
          <form onSubmit={handleGenerate} className="form-grid-3" style={{ alignItems: "flex-end" }}>
            <div className="form-group">
              <label className="form-label">Employee *</label>
              <select className="form-input" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                <option value="">Select Employee</option>
                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>{emp.user?.name} ({emp.employeeId})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Month *</label>
              <select className="form-input" value={form.month} onChange={(e) => setForm({ ...form, month: parseInt(e.target.value) })}>
                {months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Year *</label>
              <input type="number" className="form-input" value={form.year} min="2020" max="2099"
                onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })} />
            </div>
            <div className="form-group">
              <button type="submit" className="btn btn-primary btn-full" disabled={generating}>
                {generating ? "⏳ Generating..." : "💸 Generate Salary"}
              </button>
            </div>
          </form>
          <p className="form-hint">
            ℹ️ Formula: <strong>Base Salary + Allowances − (Deductions + Unpaid Leave Deductions)</strong>
          </p>
        </div>

        {/* Salary Records */}
        <h2 className="section-title" style={{ marginTop: "2rem" }}>Salary Records</h2>
        {loading ? <Spinner /> : (
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th><th>Period</th><th>Base</th>
                  <th>Allowances</th><th>Deductions</th><th>Leave Ded.</th><th>Net Salary</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {salaries.length === 0 ? (
                  <tr><td colSpan="8" className="no-data">No salary records yet</td></tr>
                ) : salaries.map((sal) => (
                  <tr key={sal._id}>
                    <td>
                      <p className="emp-name">{sal.employee?.user?.name}</p>
                      <p className="emp-email">{sal.employee?.employeeId}</p>
                    </td>
                    <td>{monthName(sal.month)} {sal.year}</td>
                    <td>₹{sal.baseSalary?.toLocaleString()}</td>
                    <td className="text-green">+₹{sal.totalAllowances?.toLocaleString()}</td>
                    <td className="text-red">-₹{sal.totalDeductions?.toLocaleString()}</td>
                    <td className="text-red">-₹{sal.leaveDeduction?.toLocaleString()}</td>
                    <td><strong className="text-blue">₹{sal.netSalary?.toLocaleString()}</strong></td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-sm btn-primary"
                          onClick={() => handleDownloadPdf(sal._id, sal.employee?.user?.name)}>
                          📄 PDF
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(sal._id)}>Del</button>
                      </div>
                    </td>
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

export default GenerateSalary;
