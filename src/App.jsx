import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import SiteLayout from './components/layout/SiteLayout';
import AppLayout from './components/layout/AppLayout';
import { ProtectedRoute, StaffRoute } from './components/layout/RouteGuards';

import Home from './pages/site/Home';
import About from './pages/site/About';
import FAQ from './pages/site/FAQ';
import Emergency from './pages/site/Emergency';
import Login from './pages/site/Login';

import Feed from './pages/app/Feed';
import ReportForm from './pages/app/ReportForm';
import MapView from './pages/app/MapView';
import Track from './pages/app/Track';
import ReportDetail from './pages/app/ReportDetail';
import Notifications from './pages/app/Notifications';
import Profile from './pages/app/Profile';

import Dashboard from './pages/admin/Dashboard';
import ManageReports from './pages/admin/ManageReports';
import Analytics from './pages/admin/Analytics';
import Broadcast from './pages/admin/Broadcast';
import Users from './pages/admin/Users';
import RoutesCategories from './pages/admin/RoutesCategories';
import AuditLog from './pages/admin/AuditLog';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/emergency" element={<Emergency />} />
            <Route path="/login" element={<Login />} />
          </Route>

          <Route element={<AppLayout />}>
            <Route path="/feed" element={<Feed />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/detail/:id" element={<ReportDetail />} />

            <Route path="/report" element={<ProtectedRoute><ReportForm /></ProtectedRoute>} />
            <Route path="/track" element={<ProtectedRoute><Track /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            <Route path="/admin" element={<StaffRoute><Dashboard /></StaffRoute>} />
            <Route path="/admin/reports" element={<StaffRoute><ManageReports /></StaffRoute>} />
            <Route path="/admin/analytics" element={<StaffRoute><Analytics /></StaffRoute>} />
            <Route path="/admin/broadcast" element={<StaffRoute><Broadcast /></StaffRoute>} />
            <Route path="/admin/users" element={<StaffRoute><Users /></StaffRoute>} />
            <Route path="/admin/routes" element={<StaffRoute><RoutesCategories /></StaffRoute>} />
            <Route path="/admin/audit" element={<StaffRoute><AuditLog /></StaffRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
