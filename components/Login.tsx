import React, { useState } from 'react';
import { useApp } from '../services/AppContext';
import { User, Lock, ArrowRight, AlertCircle } from 'lucide-react';

const Login: React.FC = () => {
  const { login, companyConfig } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
        setError('Please enter both username and password');
        return;
    }
    
    const success = login(username, password);
    if (!success) {
        setError('Invalid username or password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-8 text-center bg-slate-900 text-white relative overflow-hidden">
            <div className="relative z-10">
                 <div 
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-2xl text-slate-900 shadow-lg"
                    style={{ backgroundColor: companyConfig.primaryColor }}
                >
                    {companyConfig.name.substring(0, 2).toUpperCase()}
                </div>
                <h1 className="text-2xl font-bold">{companyConfig.name}</h1>
                <p className="text-slate-400 mt-2">Supply Chain Management System</p>
            </div>
        </div>
        
        <div className="p-8">
            <h2 className="text-center text-slate-900 font-semibold mb-6">Sign In to Dashboard</h2>
            
            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-lg text-sm flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                            placeholder="Enter username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="password" 
                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                </div>

                <button 
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold transition-transform active:scale-95 shadow-md mt-6"
                    style={{ backgroundColor: companyConfig.primaryColor }}
                >
                    Sign In <ArrowRight size={18} />
                </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100">
                <p className="text-center text-xs text-slate-400">
                    Default Logins:<br/>
                    admin / password<br/>
                    warehouse / password<br/>
                    supplier / password
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;