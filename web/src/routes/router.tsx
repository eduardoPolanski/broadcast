import { Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
import { PrivateRoute } from "./PrivateRoute";
import { AppLayout } from "../components/AppLayout";
import { ConnectionsPage } from "../features/connections/ConnectionsPage";
import { ContactsPage } from "../features/contacts/ContactsPage";
import { MessagesPage } from "../features/messages/MessagesPage";

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/connections" replace />} />
          <Route path="/connections" element={<ConnectionsPage />} />
          <Route path="/connections/:connectionId/contacts" element={<ContactsPage />} />
          <Route path="/connections/:connectionId/messages" element={<MessagesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/connections" replace />} />
    </Routes>
  );
};
