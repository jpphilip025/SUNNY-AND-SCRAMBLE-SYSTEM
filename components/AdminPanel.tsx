
import React, { useState } from 'react';
import { useApp } from '../services/AppContext';
import { Save, RefreshCw, Trash2, Plus, User as UserIcon, Shield, Truck } from 'lucide-react';
import { Role, User } from '../types';

const AdminPanel: React.FC = () => {
  const { companyConfig, updateConfig, users, addUser, updateUser, deleteUser, warehouses } = useApp();
  const [activeTab, setActiveTab] = useState<'config' | 'users'>('config');
  
  // Config State
  const [configData, setConfigData] = useState(companyConfig);
  const [saved, setSaved] = useState(false);

  // User Management State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userFormData, setUserFormData] = useState<Partial<User>>({ name: '', username: '', password: '', role: 'warehouse', email: '' });

  const handleConfigChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfigData({ ...configData, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleSaveConfig = () => {
    updateConfig(configData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userFormData.id) {
        updateUser(userFormData as User);
    } else {
        addUser(userFormData as User);
    }
    setIsUserModalOpen(false);
    setUserFormData({ name: '', username: '', password: '', role: 'warehouse', email: '' });
  };

  const openUserEdit = (user: User) => {
    setUserFormData(user);
    setIsUserModalOpen(true);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button 
            onClick={() => setActiveTab('config')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'config' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
        >
            System Configuration
        </button>
        <button 
            onClick={() => setActiveTab('users')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
        >
            User Management
        </button>
      </div>

      {activeTab === 'config' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">System Branding & Config</h2>
            <p className="text-slate-500 mb-6">Customize the application branding and details.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                        <input 
                            type="text" 
                            name="name"
                            value={configData.name}
                            onChange={handleConfigChange}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                        <input 
                            type="text" 
                            name="address"
                            value={configData.address}
                            onChange={handleConfigChange}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Logo URL</label>
                        <input 
                            type="text" 
                            name="logoUrl"
                            placeholder="https://example.com/logo.png"
                            value={configData.logoUrl}
                            onChange={handleConfigChange}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Primary Color</label>
                        <div className="flex gap-2 items-center">
                            <input 
                                type="color" 
                                name="primaryColor"
                                value={configData.primaryColor}
                                onChange={handleConfigChange}
                                className="h-10 w-20 p-1 border border-slate-200 rounded cursor-pointer"
                            />
                            <span className="text-slate-500 text-sm font-mono">{configData.primaryColor}</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Secondary Color</label>
                        <div className="flex gap-2 items-center">
                            <input 
                                type="color" 
                                name="secondaryColor"
                                value={configData.secondaryColor}
                                onChange={handleConfigChange}
                                className="h-10 w-20 p-1 border border-slate-200 rounded cursor-pointer"
                            />
                            <span className="text-slate-500 text-sm font-mono">{configData.secondaryColor}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
                <button 
                    onClick={() => setConfigData(companyConfig)}
                    className="flex items-center gap-2 px-6 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 font-medium"
                >
                    <RefreshCw size={18} /> Reset
                </button>
                <button 
                    onClick={handleSaveConfig}
                    className="flex items-center gap-2 px-8 py-2 text-white rounded-lg hover:opacity-90 font-medium shadow-sm transition-all"
                    style={{ backgroundColor: configData.primaryColor }}
                >
                    {saved ? 'Saved!' : <><Save size={18} /> Save Changes</>}
                </button>
            </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
             <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
                    <p className="text-slate-500">Add, remove, or modify system access.</p>
                </div>
                <button 
                    onClick={() => { setUserFormData({ name: '', username: '', password: '', role: 'warehouse', email: '' }); setIsUserModalOpen(true); }}
                    className="flex items-center gap-2 px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: companyConfig.primaryColor }}
                >
                    <Plus size={18} /> Add User
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map(user => (
                    <div key={user.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                                    {user.role === 'admin' ? <Shield size={20}/> : 
                                     user.role === 'driver' ? <Truck size={20}/> : 
                                     <UserIcon size={20}/>}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">{user.name}</h3>
                                    <p className="text-xs text-slate-500 uppercase font-semibold">{user.role}</p>
                                </div>
                            </div>
                            {user.role !== 'admin' && ( // Prevent deleting admin self
                                <button onClick={() => deleteUser(user.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                        <div className="space-y-2 text-sm text-slate-600">
                             <div className="flex justify-between">
                                <span className="text-slate-400">Username:</span>
                                <span className="font-mono">{user.username}</span>
                             </div>
                             <div className="flex justify-between">
                                <span className="text-slate-400">Email:</span>
                                <span>{user.email}</span>
                             </div>
                             {user.warehouseId && (
                                 <div className="flex justify-between">
                                    <span className="text-slate-400">Warehouse ID:</span>
                                    <span className="font-mono text-xs bg-slate-100 px-1 rounded">{user.warehouseId}</span>
                                 </div>
                             )}
                        </div>
                        <button 
                            onClick={() => openUserEdit(user)}
                            className="w-full mt-4 py-2 text-center text-sm font-medium border border-slate-200 rounded-lg hover:bg-slate-50"
                        >
                            Edit Profile
                        </button>
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* User Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 animate-in fade-in zoom-in duration-200">
                <h3 className="text-xl font-bold mb-4">{userFormData.id ? 'Edit User' : 'Create New User'}</h3>
                <form onSubmit={handleUserSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input 
                            required 
                            type="text" 
                            className="w-full border border-slate-600 bg-slate-700 text-white p-2 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-amber-500 outline-none" 
                            value={userFormData.name} 
                            onChange={e => setUserFormData({...userFormData, name: e.target.value})} 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                        <input 
                            required 
                            type="email" 
                            className="w-full border border-slate-600 bg-slate-700 text-white p-2 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-amber-500 outline-none" 
                            value={userFormData.email} 
                            onChange={e => setUserFormData({...userFormData, email: e.target.value})} 
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                            <input 
                                required 
                                type="text" 
                                className="w-full border border-slate-600 bg-slate-700 text-white p-2 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-amber-500 outline-none" 
                                value={userFormData.username} 
                                onChange={e => setUserFormData({...userFormData, username: e.target.value})} 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input 
                                required 
                                type="text" 
                                className="w-full border border-slate-600 bg-slate-700 text-white p-2 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-amber-500 outline-none" 
                                value={userFormData.password} 
                                onChange={e => setUserFormData({...userFormData, password: e.target.value})} 
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                        <select 
                            className="w-full border border-slate-600 bg-slate-700 text-white p-2 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" 
                            value={userFormData.role || 'warehouse'} 
                            onChange={e => setUserFormData({...userFormData, role: e.target.value as Role})}
                        >
                            <option value="admin">Administrator</option>
                            <option value="warehouse">Warehouse Staff</option>
                            <option value="logistics">Logistics Mgr</option>
                            <option value="driver">Truck Driver</option>
                            <option value="supplier">Supplier</option>
                        </select>
                    </div>
                    
                    {/* Warehouse ID - mainly for drivers/staff */}
                    {(userFormData.role === 'driver' || userFormData.role === 'warehouse') && (
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Assigned Warehouse</label>
                             <input 
                                list="warehouse-list"
                                type="text" 
                                placeholder="Search or select warehouse..." 
                                className="w-full border border-slate-600 bg-slate-700 text-white p-2 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-amber-500 outline-none" 
                                value={userFormData.warehouseId || ''} 
                                onChange={e => setUserFormData({...userFormData, warehouseId: e.target.value})} 
                             />
                             <datalist id="warehouse-list">
                                {warehouses.map(w => (
                                    <option key={w.id} value={w.id}>{w.name} ({w.location})</option>
                                ))}
                             </datalist>
                             <p className="text-xs text-slate-400 mt-1">Search via ID or Name to link user.</p>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-white rounded-lg hover:opacity-90" style={{backgroundColor: companyConfig.primaryColor}}>Save User</button>
                    </div>
                </form>
             </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
