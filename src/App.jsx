import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LogisticsProvider } from './context/LogisticsContext';
import AppShell from './components/layout/AppShell';
import DemoBar from './components/layout/DemoBar';

import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import OrderDetailPage from './pages/admin/OrderDetailPage';
import PartnersPage from './pages/admin/PartnersPage';
import CouriersPage from './pages/admin/CouriersPage';
import FleetMapPage from './pages/admin/FleetMapPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';
import SettingsPage from './pages/admin/SettingsPage';

import PortalOverviewPage from './pages/portal/PortalOverviewPage';
import CreateShipmentPage from './pages/portal/CreateShipmentPage';
import MyShipmentsPage from './pages/portal/MyShipmentsPage';
import MerchantProfilePage from './pages/portal/MerchantProfilePage';

import TrackWaybillPage from './pages/shared/TrackWaybillPage';

export default function App() {
  return (
    <ThemeProvider>
      <LogisticsProvider>
        <DemoBar />
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<Navigate to="/admin" replace />} />
              {/* Admin Operations Routes */}
              <Route path="/admin" element={<AdminOrdersPage />} />
              <Route path="/admin/orders/:id" element={<OrderDetailPage />} />
              <Route path="/admin/partners" element={<PartnersPage />} />
              <Route path="/admin/couriers" element={<CouriersPage />} />
              <Route path="/admin/map" element={<FleetMapPage />} />
              <Route path="/admin/analytics" element={<AnalyticsPage />} />
              <Route path="/admin/settings" element={<SettingsPage />} />

              {/* Customer / Merchant Portal Routes */}
              <Route path="/portal" element={<PortalOverviewPage />} />
              <Route path="/portal/create" element={<CreateShipmentPage />} />
              <Route path="/portal/orders" element={<MyShipmentsPage />} />
              <Route path="/portal/profile" element={<MerchantProfilePage />} />

              {/* Shared Waybill Tracking */}
              <Route path="/track" element={<TrackWaybillPage />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </LogisticsProvider>
    </ThemeProvider>
  );
}
