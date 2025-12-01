import React from 'react';
import { useApp } from '../services/AppContext';
import { 
  LayoutDashboard, 
  Package, 
  Truck, 
  Users, 
  Settings, 
  LogOut,
  ShoppingBag,
  Map
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const { currentUser, logout, companyConfig } = useApp();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin'] },
    { id: 'inventory', label: 'Warehouse', icon: Package, roles: ['admin', 'warehouse'] },
    { id: 'logistics', label: 'Logistics', icon: Truck, roles: ['admin', 'logistics'] },
    { id: 'suppliers', label: 'Suppliers', icon: Users, roles: ['admin', 'supplier'] },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, roles: ['admin', 'supplier', 'warehouse', 'logistics'] },
    { id: 'deliveries', label: 'My Deliveries', icon: Map, roles: ['driver'] }, // New Driver Item
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin'] },
  ];

  const filteredItems = menuItems.filter(item => 
    currentUser && item.roles.includes(currentUser.role!)
  );

  return (
    <div className="h-screen w-64 bg-slate-900 text-white flex flex-col fixed left-0 top-0 shadow-xl z-50 transition-all duration-300">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
            <div 
                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-slate-900"
                style={{ backgroundColor: companyConfig.primaryColor }}
            >
                {companyConfig.logoUrl ? <img src={companyConfig.logoUrl} alt="Logo" className="w-full h-full rounded-full object-cover"/> : companyConfig.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
                <h1 className="font-bold text-sm leading-tight">{companyConfig.name}</h1>
                <p className="text-xs text-slate-400 capitalize">{currentUser?.role}</p>
            </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                active 
                  ? 'text-slate-900 font-medium' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
              style={active ? { backgroundColor: companyConfig.primaryColor } : {}}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-slate-800 transition-colors"
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;