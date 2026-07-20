import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Guards a route subtree: redirects unauthenticated users to `redirectTo`,
// and redirects authenticated users whose role isn't in `allow`.
const ProtectedRoute = ({ allow, redirectTo = "/" }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to={redirectTo} replace />;
  if (allow && !allow.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
};

export default ProtectedRoute;
