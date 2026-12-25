import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { QrModal } from './components/QrModal';
import { BookingModal } from './components/BookingModal';
import { AiChatbot } from './components/AiChatbot';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { CustomerDashboard } from './pages/dashboards/CustomerDashboard';
import { ClientDashboard } from './pages/dashboards/ClientDashboard';
import { OemDashboard } from './pages/dashboards/OemDashboard';
import { ProviderDashboard } from './pages/dashboards/ProviderDashboard';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';

const AppContent: React.FC = () => {
  const { view, currentUser } = useApp();

  const renderDashboard = () => {
    if (!currentUser) return <AuthPage />;
    switch (currentUser.role) {
      case 'customer':
        return <CustomerDashboard />;
      case 'client':
        return <ClientDashboard />;
      case 'oem':
        return <OemDashboard />;
      case 'provider':
        return <ProviderDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <CustomerDashboard />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-onit-black">
      <Navbar />
      <main className="flex-1">
        {view === 'home' && <HomePage />}
        {view === 'auth' && <AuthPage />}
        {view === 'dashboard' && renderDashboard()}
      </main>
      <BookingModal />
      <QrModal />
      <AiChatbot />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
