import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import MainLayout from "./components/layout/MainLayout"
import AuthProvider from "./features/auth/AuthProvider";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import SignInPage from "./features/auth/SignInPage";
import RegisterPage from "./features/auth/RegisterPage";
import ForgotPasswordPage from "./features/auth/ForgotPasswordPage";
import ResetPasswordPage from "./features/auth/ResetPasswordPage";

import ClientsPage from "./features/clients/ClientsPage"
import ClientDetailsPage from "./features/clients/ClientDetailsPage";
import OverviewPage from "./features/dashboard/OverviewPage";
import ProjectPages from "./features/projects/ProjectPages";
import ProjectDetails from "./features/projects/ProjectDetails";
import InvoicesPage from "./features/invoices/InvoicesPage";
import InvoiceDetailsPage from "./features/invoices/InvoiceDetailsPage";
import InvoiceEditorPage from "./features/invoices/InvoiceEditorPage";
import SettingsPage from "./features/settings/SettingsPage";
function App() {
    return(
      <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
         

        <Route element={<ProtectedRoute />}>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Navigate to="/overview" replace />} />
              <Route path="overview" element={<OverviewPage />} />
              <Route path="clients" element={<ClientsPage />} />
              <Route path="clients/:clientId" element={<ClientDetailsPage />} />
              <Route path="projects" element={<ProjectPages />} />
              <Route path="projects/:projectId"  element={<ProjectDetails />} />
              <Route path="invoices" element={<InvoicesPage />} />
              <Route path="invoices/new" element={<InvoiceEditorPage />} />
              <Route path="invoices/:invoiceId" element={<InvoiceDetailsPage />} />
              <Route path="invoices/:invoiceId/edit" element={<InvoiceEditorPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
        </Route>

          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
    )
}

export default App 