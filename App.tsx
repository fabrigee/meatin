import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { UserRole } from './types';
import Layout from './components/Layout';
import RoleSelection from './pages/RoleSelection';
import FloorPlan from './pages/FloorPlan';
import OrderEntry from './pages/OrderEntry';
import KitchenDisplay from './pages/KitchenDisplay';
import ManagerDashboard from './pages/ManagerDashboard';
import AdminPage from './pages/AdminPage';
import StockReporting from './pages/StockReporting';

const AppContent: React.FC = () => {
  const { role, activeTableId, setActiveTableId } = useApp();
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const handleHashChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Simple Router based on Role and Hash
  if (!role) {
    return <RoleSelection />;
  }

  // Stock & Reporting View (Dedicated for Stock role or accessible by all via #stock)
  if (role === UserRole.STOCK || hash === '#stock') {
    return (
      <Layout>
        <StockReporting />
      </Layout>
    );
  }

  // Admin View (Manager only)
  if (role === UserRole.MANAGER && hash === '#admin') {
    return (
      <Layout>
        <AdminPage />
      </Layout>
    );
  }

  // Kitchen Display View (Always forces this view if Chef)
  if (role === UserRole.CHEF || hash === '#kitchen') {
    return (
      <Layout>
        <KitchenDisplay />
      </Layout>
    );
  }

  // Dashboard View
  if ((role === UserRole.MANAGER || role === UserRole.WAITER) && hash === '#dashboard') {
    return (
      <Layout>
        <ManagerDashboard />
      </Layout>
    );
  }

  // Waiter Order Flow
  if (role === UserRole.WAITER || role === UserRole.MANAGER) {
    // If a table is selected, show order entry
    if (activeTableId) {
      return (
        <Layout>
          <OrderEntry onBack={() => setActiveTableId(null)} />
        </Layout>
      );
    }
    
    // Default: Floor Plan
    return (
      <Layout>
        <FloorPlan onTableSelect={setActiveTableId} />
      </Layout>
    );
  }

  return <div>Unknown State</div>;
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;