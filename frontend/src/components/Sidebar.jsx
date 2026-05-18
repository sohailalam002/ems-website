import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const adminLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/admin/employees", label: "Employees", icon: "👥" },
  { to: "/admin/leaves", label: "Leave Requests", icon: "📋" },
  { to: "/admin/salary", label: "Generate Salary", icon: "💰" },
  { to: "/admin/reports", label: "Reports", icon: "📈" },
];

const employeeLinks = [
  { to: "/employee/dashboard", label: "Dashboard", icon: "🏠" },
  { to: "/employee/leaves", label: "Apply Leave", icon: "📋" },
  { to: "/employee/salary", label: "My Salary", icon: "💰" },
];

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const links = isAdmin ? adminLinks : employeeLinks;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      {/* Logo / Brand */}
      <div className="sidebar-brand">
        <span className="brand-icon">💼</span>
        <span className="brand-text">PayrollPro</span>
      </div>

      {/* User Info */}
      <div className="sidebar-user">
        <div className="user-avatar">{user?.name ? user.name.charAt(0).toUpperCase() : "?"}</div>
        <div className="user-info">
          <p className="user-name">{user?.name}</p>
          <span className={`role-badge ${isAdmin ? "role-admin" : "role-employee"}`}>
            {isAdmin ? "Admin" : "Employee"}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}
          >
            <span className="nav-icon">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button className="logout-btn" onClick={handleLogout}>
        <span>🚪</span>
        <span>Logout</span>
      </button>
    </aside>
  );
};

export default Sidebar;
