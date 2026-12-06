import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './layouts/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ItemsPage from './pages/ItemsPage';
import StaffPage from './pages/StaffPage';
import TransactionsPage from './pages/TransactionsPage';
import StockPage from './pages/StockPage';
import RatesPage from './pages/RatesPage';
import ReportsPage from './pages/ReportsPage';
import NotificationsPage from './pages/NotificationsPage';
import ActivityPage from './pages/ActivityPage';
import ProfilePage from './pages/ProfilePage';

function Protected({ children, adminOnly=false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Protected><Layout /></Protected>}>
        <Route index element={<DashboardPage />} />
        <Route path="chemicals" element={<ItemsPage type="Chemical" />} />
        <Route path="reagents" element={<ItemsPage type="Reagent" />} />
        <Route path="staff" element={<Protected adminOnly><StaffPage /></Protected>} />
        <Route path="purchases" element={<TransactionsPage mode="purchase" />} />
        <Route path="usage" element={<TransactionsPage mode="usage" />} />
        <Route path="stock" element={<StockPage />} />
        <Route path="rates" element={<Protected adminOnly><RatesPage /></Protected>} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="notifications" element={<Protected adminOnly><NotificationsPage /></Protected>} />
        <Route path="activity" element={<Protected adminOnly><ActivityPage /></Protected>} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
