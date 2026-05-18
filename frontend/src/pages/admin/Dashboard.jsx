import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Spinner from "../../components/Spinner";




const AdminDashboard = () => {
  const [stats, setStats] = useState({ employees: 0, leaves: 0, pendingLeaves: 0, totalSalary: 0 });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [empRes, leaveRes, salaryRes] = await Promise.all([
          API.get("reports/employees"),
          API.get("reports/leaves"),
          API.get("reports/salary"),
        ]);

        setStats({
          employees: empRes.data.total,
          leaves: leaveRes.data.stats.total,
          pendingLeaves: leaveRes.data.stats.pending,
          totalSalary: salaryRes.data.summary.totalNetSalary,
        });


      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="layout">
      <Sidebar />
      <main className="main-content"><Spinner /></main>
    </div>
  );

  const statCards = [
    { label: "Total Employees", value: stats.employees, icon: "👥", color: "card-blue" },
    { label: "Total Leaves", value: stats.leaves, icon: "📋", color: "card-purple" },
    { label: "Pending Leaves", value: stats.pendingLeaves, icon: "⏳", color: "card-orange" },
    { label: "Total Salary Paid", value: `₹${stats.totalSalary.toLocaleString()}`, icon: "💰", color: "card-green" },
  ];

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Welcome back! Here's what's happening.</p>
        </div>

        {/* Stat Cards */}
        <div className="stats-grid">
          {statCards.map((card) => (
            <div key={card.label} className={`stat-card ${card.color}`}>
              <div className="stat-icon">{card.icon}</div>
              <div className="stat-info">
                <p className="stat-value">{card.value}</p>
                <p className="stat-label">{card.label}</p>
              </div>
            </div>
          ))}
        </div>


        {/* Quick Actions */}
        <div className="quick-actions">
          <h2 className="section-title">Quick Actions</h2>
          <div className="action-grid">
            <Link to="/admin/employees" className="action-card">
              <span className="action-icon">➕</span>
              <span>Add Employee</span>
            </Link>
            <Link to="/admin/leaves" className="action-card">
              <span className="action-icon">✅</span>
              <span>Review Leaves</span>
            </Link>
            <Link to="/admin/salary" className="action-card">
              <span className="action-icon">💸</span>
              <span>Generate Salary</span>
            </Link>
            <Link to="/admin/reports" className="action-card">
              <span className="action-icon">📊</span>
              <span>View Reports</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
