import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Sidebar }        from './components/layout/Sidebar';
import { Header }         from './components/layout/Header';

import Login     from './pages/auth/Login';
import Register  from './pages/auth/Register';

import Dashboard      from './pages/Dashboard';
import Batiments      from './pages/Batiments';
import BatimentDetail from './pages/BatimentDetail';
import Carte          from './pages/Carte';
import Inspections    from './pages/Inspections';
import Anomalies      from './pages/Anomalies';
import Interventions  from './pages/Interventions';
import Financements   from './pages/Financements';
import Frequentation  from './pages/Frequentation';
import Utilisateurs   from './pages/Utilisateurs';
import Rapports       from './pages/Rapports';

import AssetsPage      from './modules/assets/pages/AssetsPage';
import NewAssetPage    from './modules/assets/pages/NewAssetPage';
import AssetDetailPage from './modules/assets/pages/AssetDetailPage';
import EditAssetPage   from './modules/assets/pages/EditAssetPage';
import ImportPage      from './modules/assets/pages/ImportPage';

import MaintenancePage    from './modules/maintenance/pages/MaintenancePage';
import NewTicketPage      from './modules/maintenance/pages/NewTicketPage';
import TicketDetailPage   from './modules/maintenance/pages/TicketDetailPage';

function Layout() {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"      element={<Dashboard />} />
          <Route path="batiments"      element={<Batiments />} />
          <Route path="batiments/:id"  element={<BatimentDetail />} />
          <Route path="carte"          element={<Carte />} />
          <Route path="inspections"    element={<Inspections />} />
          <Route path="anomalies"      element={<Anomalies />} />
          <Route path="interventions"  element={<Interventions />} />
          <Route path="financements"   element={<Financements />} />
          <Route path="frequentation"  element={<Frequentation />} />
          <Route path="utilisateurs"   element={<Utilisateurs />} />
          <Route path="rapports"       element={<Rapports />} />
          <Route path="assets"          element={<AssetsPage />} />
          <Route path="assets/import"   element={<ImportPage />} />
          <Route path="assets/new"      element={<NewAssetPage />} />
          <Route path="assets/:id"      element={<AssetDetailPage />} />
          <Route path="assets/:id/edit" element={<EditAssetPage />} />
          <Route path="maintenance"     element={<MaintenancePage />} />
          <Route path="maintenance/new" element={<NewTicketPage />} />
          <Route path="maintenance/:id" element={<TicketDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
