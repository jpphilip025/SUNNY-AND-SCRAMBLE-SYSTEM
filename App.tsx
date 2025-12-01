
import React, { useState } from 'react';
import { AppProvider, useApp } from './services/AppContext';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Logistics from './components/Logistics';
import AdminPanel from './components/AdminPanel';
import Suppliers from './components/Suppliers';
import Orders from './components/Orders';
import DriverPanel from './components/DriverPanel';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

const NotificationBanner = () => {
    const { notification } = useApp();

    if (!notification) return null;

    return (
        <div className={`fixed top-5 right-5 z-[100] px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-in slide-in-from-right duration-300 ${
            notification.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
            {notification.type === 'success' ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
            <p className="font-medium">{notification.message}</p>
        </div>
    );
};

// Wrapper to handle conditional rendering based on auth
const MainLayout: React.FC = () => {
  const { currentUser } = useApp();
  const [currentView, setCurrentView] = useState('dashboard');

  if (!currentUser) {
    return (
        <>
            <NotificationBanner />
            <Login />
        </>
    );
  }

  const renderContent = () => {
    switch (currentView) {
        case 'dashboard': return <Dashboard />;
        case 'inventory': return <Inventory />;
        case 'logistics': return <Logistics />;
        case 'settings': return <AdminPanel />;
        case 'suppliers': return <Suppliers />;
        case 'orders': return <Orders />;
        case 'deliveries': return <DriverPanel />;
        default: return <div className="p-10 text-center text-slate-500">Module under development</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <NotificationBanner />
      <Sidebar currentView={currentView} setView={setCurrentView} />
      <div className="flex-1 ml-64 p-8 overflow-y-auto h-screen print:ml-0 print:p-0">
        <header className="flex justify-between items-center mb-8 print:hidden">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 capitalize">{currentView.replace('-', ' ')}</h1>
                <p className="text-slate-500 text-sm">Welcome back, {currentUser.name}</p>
            </div>
            <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                    <p className="text-sm font-bold text-slate-900">{new Date().toLocaleDateString()}</p>
                    <p className="text-xs text-slate-500">System Online</p>
                </div>
            </div>
        </header>
        <main className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            {renderContent()}
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
};

export default App;
