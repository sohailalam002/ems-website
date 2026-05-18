import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Spinner from "../../components/Spinner";
import { toast } from "react-toastify";
import {
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";

const months = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const Reports = () => {
  const [activeTab, setActiveTab] = useState("salary");
  const [empReport, setEmpReport] = useState(null);
  const [leaveReport, setLeaveReport] = useState(null);
  const [salaryReport, setSalaryReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ year: new Date().getFullYear(), month: "" });

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [e, l, s] = await Promise.all([
        API.get("reports/employees"),
        API.get("reports/leaves", { params: { year: filters.year, month: filters.month || undefined } }),
        API.get("reports/salary", { params: { year: filters.year, month: filters.month || undefined } }),
      ]);
      setEmpReport(e.data);
      setLeaveReport(l.data);
      setSalaryReport(s.data);
    } catch {
      toast.error("Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, [filters]);

  const tabs = [
    { id: "salary", label: "💰 Salary Report" },
    { id: "leaves", label: "📋 Leave Report" },
    { id: "employees", label: "👥 Employee Report" },
  ];


  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Reports</h1>
            <p className="page-subtitle">Analytics and insights for the organization</p>
          </div>
          <div className="filter-bar">
            <select className="form-input" style={{ width: "auto" }} value={filters.month}
              onChange={(e) => setFilters({ ...filters, month: e.target.value })}>
              <option value="">All Months</option>
              {months.slice(1).map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
            </select>
            <input type="number" className="form-input" style={{ width: "100px" }}
              value={filters.year} min="2020" max="2099"
              onChange={(e) => setFilters({ ...filters, year: e.target.value })} />
            <button className="btn btn-primary" onClick={fetchReports}>Apply</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {tabs.map((t) => (
            <button key={t.id} className={`tab-btn ${activeTab === t.id ? "tab-active" : ""}`}
              onClick={() => setActiveTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? <Spinner /> : (
          <>
            {/* Salary Report */}
            {activeTab === "salary" && salaryReport && (
              <div>
                <div className="stats-grid" style={{ marginBottom: "1.5rem" }}>
                  {[
                    { label: "Total Records", value: salaryReport.summary.totalRecords, icon: "📄" },
                    { label: "Net Salary Paid", value: `₹${salaryReport.summary.totalNetSalary.toLocaleString()}`, icon: "💰" },
                    { label: "Total Allowances", value: `₹${salaryReport.summary.totalAllowances.toLocaleString()}`, icon: "➕" },
                    { label: "Leave Deductions", value: `₹${salaryReport.summary.totalLeaveDeductions.toLocaleString()}`, icon: "➖" },
                  ].map((s) => (
                    <div key={s.label} className="stat-card card-blue">
                      <div className="stat-icon">{s.icon}</div>
                      <div className="stat-info">
                        <p className="stat-value">{s.value}</p>
                        <p className="stat-label">{s.label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="table-card" style={{ marginTop: "1rem" }}>
                  <table className="data-table">
                    <thead>
                      <tr><th>Employee</th><th>Period</th><th>Base</th><th>Allowances</th><th>Deductions</th><th>Net</th></tr>
                    </thead>
                    <tbody>
                      {salaryReport.records.map((s) => (
                        <tr key={s._id}>
                          <td>{s.employee?.user?.name}</td>
                          <td>{months[s.month]} {s.year}</td>
                          <td>₹{s.baseSalary?.toLocaleString()}</td>
                          <td className="text-green">+₹{s.totalAllowances?.toLocaleString()}</td>
                          <td className="text-red">-₹{s.totalDeductions?.toLocaleString()}</td>
                          <td><strong className="text-blue">₹{s.netSalary?.toLocaleString()}</strong></td>
                        </tr>
                      ))}
                      {salaryReport.records.length === 0 && (
                        <tr><td colSpan="6" className="no-data">No records</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Leave Report */}
            {activeTab === "leaves" && leaveReport && (
              <div>
                <div className="stats-grid" style={{ marginBottom: "1.5rem" }}>
                  {[
                    { label: "Total Leaves", value: leaveReport.stats.total, icon: "📋" },
                    { label: "Approved", value: leaveReport.stats.approved, icon: "✅" },
                    { label: "Pending", value: leaveReport.stats.pending, icon: "⏳" },
                    { label: "Rejected", value: leaveReport.stats.rejected, icon: "❌" },
                  ].map((s) => (
                    <div key={s.label} className="stat-card card-purple">
                      <div className="stat-icon">{s.icon}</div>
                      <div className="stat-info"><p className="stat-value">{s.value}</p><p className="stat-label">{s.label}</p></div>
                    </div>
                  ))}
                </div>
                <div className="table-card">
                  <table className="data-table">
                    <thead>
                      <tr><th>Employee</th><th>Type</th><th>Reason</th><th>Start</th><th>End</th><th>Days</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {leaveReport.leaves.map((l) => (
                        <tr key={l._id}>
                          <td>{l.employee?.user?.name}</td>
                          <td><span className="badge badge-blue">{l.leaveType}</span></td>
                          <td>{l.reason}</td>
                          <td>{new Date(l.startDate).toLocaleDateString()}</td>
                          <td>{new Date(l.endDate).toLocaleDateString()}</td>
                          <td>{l.totalDays}</td>
                          <td><span className={`badge ${l.status === "approved" ? "badge-green" : l.status === "pending" ? "badge-orange" : "badge-red"}`}>{l.status}</span></td>
                        </tr>
                      ))}
                      {leaveReport.leaves.length === 0 && <tr><td colSpan="7" className="no-data">No leaves</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Employee Report */}
            {activeTab === "employees" && empReport && (
              <div>
                <div className="table-card">
                  <table className="data-table">
                    <thead>
                      <tr><th>ID</th><th>Name</th><th>Email</th><th>Department</th><th>Designation</th><th>Base Salary</th><th>Joining</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {empReport.employees.map((e) => (
                        <tr key={e.employeeId}>
                          <td><span className="badge badge-blue">{e.employeeId}</span></td>
                          <td>{e.name}</td>
                          <td>{e.email}</td>
                          <td>{e.department}</td>
                          <td>{e.designation}</td>
                          <td>₹{e.baseSalary?.toLocaleString()}</td>
                          <td>{new Date(e.dateOfJoining).toLocaleDateString()}</td>
                          <td><span className={`badge ${e.isActive ? "badge-green" : "badge-red"}`}>{e.isActive ? "Active" : "Inactive"}</span></td>
                        </tr>
                      ))}
                      {empReport.employees.length === 0 && <tr><td colSpan="8" className="no-data">No employees</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Reports;
