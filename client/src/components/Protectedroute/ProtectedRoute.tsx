import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import CurrentUserContext from "../../contexts/CurrentUserContext";

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useContext(CurrentUserContext);

  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/signin" replace />;

  return <Outlet />;
}
