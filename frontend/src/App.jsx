import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import PrivateRoute from "./components/PrivateRoute";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import Employees from "./pages/admin/Employees";
import Leaves from "./pages/admin/Leaves";
import GenerateSalary from "./pages/admin/GenerateSalary";
import Reports from "./pages/admin/Reports";

// Employee Pages
import EmployeeDashboard from "./pages/employee/Dashboard";
import ApplyLeave from "./pages/employee/ApplyLeave";
import MySalary from "./pages/employee/MySalary";

// Redirect user based on authentication status and role
const RootRedirect = () => {
  const { user, isAdmin } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  
  return <Navigate to={isAdmin ? "/admin/dashboard" : "/employee/dashboard"} replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>}
          />
          <Route
            path="/admin/employees"
            element={<PrivateRoute role="admin"><Employees /></PrivateRoute>}
          />
          <Route
            path="/admin/leaves"
            element={<PrivateRoute role="admin"><Leaves /></PrivateRoute>}
          />
          <Route
            path="/admin/salary"
            element={<PrivateRoute role="admin"><GenerateSalary /></PrivateRoute>}
          />
          <Route
            path="/admin/reports"
            element={<PrivateRoute role="admin"><Reports /></PrivateRoute>}
          />

          {/* Employee Routes */}
          <Route
            path="/employee/dashboard"
            element={<PrivateRoute role="employee"><EmployeeDashboard /></PrivateRoute>}
          />
          <Route
            path="/employee/leaves"
            element={<PrivateRoute role="employee"><ApplyLeave /></PrivateRoute>}
          />
          <Route
            path="/employee/salary"
            element={<PrivateRoute role="employee"><MySalary /></PrivateRoute>}
          />

          {/* Default Redirects */}
          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>

      {/* Global Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
      />
    </AuthProvider>
  );
}

export default App;
