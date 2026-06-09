import { Navigate, Route, Routes } from "react-router-dom";
import { BrowserRouter } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import UsersPage from "./pages/UsersPage";
import CustomersPage from "./pages/CustomersPage";
import CampaignsPage from "./pages/CampaignsPage";
import LeadsPage from "./pages/LeadsPage";
import DialpadPage from "./pages/DialpadPage";
import SupervisorPage from "./pages/SupervisorPage";
import QueuesPage from "./pages/QueuesPage";
import RecordingsPage from "./pages/RecordingsPage";
import ReportsPage from "./pages/ReportsPage";
import DialerEnginePage from "./pages/DialerEnginePage";
import DialerReportsPage from "./pages/DialerReportsPage";
import RbacPage from "./pages/RbacPage";
import WebRtcDialer from "./components/WebRtcDialer";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/dialpad" element={<DialpadPage />} />
            <Route path="/webrtc" element={<WebRtcDialer />} />
            <Route path="/supervisor" element={<SupervisorPage />} />
            <Route path="/queues" element={<QueuesPage />} />
            <Route path="/recordings" element={<RecordingsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/dialer" element={<DialerEnginePage />} />
            <Route path="/dialer-reports" element={<DialerReportsPage />} />
            <Route path="/rbac" element={<RbacPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
