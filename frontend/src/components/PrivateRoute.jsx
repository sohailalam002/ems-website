import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Protect routes based on authentication and optional role
const PrivateRoute = ({ children, role }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (role && user.role !== role) {
    // Redirect to appropriate dashboard
    return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/employee/dashboard"} replace />;
  }

  return children;
};

export default PrivateRoute;
