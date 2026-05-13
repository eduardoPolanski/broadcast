import { Navigate, Outlet, useLocation } from "react-router-dom";
import { CircularProgress, Stack } from "@mui/material";
import { useAuth } from "../features/auth/AuthProvider";

export const PrivateRoute = () => {
  const { user, authLoading, firebaseConfigured } = useAuth();
  const location = useLocation();

  if (!firebaseConfigured) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (authLoading) {
    return (
      <Stack className="min-h-full items-center justify-center p-6">
        <CircularProgress />
      </Stack>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};
