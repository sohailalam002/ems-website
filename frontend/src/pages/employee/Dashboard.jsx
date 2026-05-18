import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Spinner from "../../components/Spinner";
import { useAuth } from "../../context/AuthContext";

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [recentSalary, setRecentSalary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, leaveRes, salRes] = await Promise.all([
          API.get("employees/me"),
          API.get("leaves/my"),
          API.get("salary"),
        ]);
        setProfile(profRes.data);
        setRecentLeaves(leaveRes.data.slice(0, 3));
        setRecentSalary(salRes.data.slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="layout"><Sidebar /><main className="main-content"><Spinner /></main></div>
  );

  const months = ["", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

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
            <h1 className="page-title">Welcome, {user?.name}! 👋</h1>
            <p className="page-subtitle">Here's an overview of your account</p>
          </div>
        </div>

        {/* Profile Card */}
        {profile && (
          <div className="profile-card">
            <div className="profile-avatar">{user?.name?.charAt(0)}</div>
            <div className="profile-info">
              <h2 className="profile-name">{user?.name}</h2>
              <p className="profile-detail">{profile.designation} • {profile.department}</p>
              <p className="profile-detail">🪪 {profile.employeeId}</p>
              <p className="profile-detail">📧 {user?.email}</p>
              {profile.phone && <p className="profile-detail">📱 {profile.phone}</p>}
            </div>
            <div className="profile-salary">
              <p className="salary-label">Base Salary</p>
              <p className="salary-value">₹{profile.baseSalary?.toLocaleString()}</p>
              <p className="salary-label">Joined: {new Date(profile.dateOfJoining).toLocaleDateString()}</p>
            </div>
          </div>
        )}

        <div className="dashboard-grid">
          {/* Recent Leaves */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Leave Requests</h2>
              <Link to="/employee/leaves" className="link-btn">View All →</Link>
            </div>
            {recentLeaves.length === 0 ? (
              <p className="no-data">No leave requests yet</p>
            ) : recentLeaves.map((leave) => (
              <div key={leave._id} className="list-item">
                <div>
                  <p className="list-primary">{leave.leaveType} leave</p>
                  <p className="list-secondary">
                    {new Date(leave.startDate).toLocaleDateString()} – {new Date(leave.endDate).toLocaleDateString()}
                    {" "}({leave.totalDays} days)
                  </p>
                </div>
                {statusBadge(leave.status)}
              </div>
            ))}
          </div>

          {/* Recent Salary */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Salary</h2>
              <Link to="/employee/salary" className="link-btn">View All →</Link>
            </div>
            {recentSalary.length === 0 ? (
              <p className="no-data">No salary records yet</p>
            ) : recentSalary.map((sal) => (
              <div key={sal._id} className="list-item">
                <div>
                  <p className="list-primary">{months[sal.month]} {sal.year}</p>
                  <p className="list-secondary">Deductions: ₹{sal.totalDeductions?.toLocaleString()}</p>
                </div>
                <strong className="text-blue">₹{sal.netSalary?.toLocaleString()}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="quick-actions" style={{ marginTop: "1.5rem" }}>
          <h2 className="section-title">Quick Actions</h2>
          <div className="action-grid">
            <Link to="/employee/leaves" className="action-card">
              <span className="action-icon">📋</span>
              <span>Apply Leave</span>
            </Link>
            <Link to="/employee/salary" className="action-card">
              <span className="action-icon">💰</span>
              <span>View Salary</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmployeeDashboard;
