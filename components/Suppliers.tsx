import React, { useState } from 'react';
import { useApp } from '../services/AppContext';
import { Supplier } from '../types';
import { Plus, Search, Mail, MapPin, Star, Edit, Trash2, Phone } from 'lucide-react';

const Suppliers: React.FC = () => {
  const { suppliers, updateSuppliers, companyConfig, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const initialFormState = { name: '', contact: '', email: '', address: '', rating: 5 };
  const [formData, setFormData] = useState(initialFormState);

  const isAdmin = currentUser?.role === 'admin';

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
        updateSuppliers(suppliers.map(s => s.id === editingId ? { ...s, ...formData } : s));
    } else {
        updateSuppliers([...suppliers, { ...formData, id: `s${Date.now()}` }]);
    }
    closeModal();
  };

  const openEdit = (supplier: Supplier) => {
    setFormData(supplier);
    setEditingId(supplier.id);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this supplier?')) {
        updateSuppliers(suppliers.filter(s => s.id !== id));
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Supplier Management</h2>
          <p className="text-slate-500">Manage vendor relationships and performance</p>
        </div>
        {isAdmin && (
            <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                style={{ backgroundColor: companyConfig.primaryColor }}
            >
                <Plus size={18} /> Add Supplier
            </button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
            type="text" 
            placeholder="Search suppliers..."
            className="w-full md:w-96 pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSuppliers.map(supplier => (
            <div key={supplier.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-lg text-slate-900">{supplier.name}</h3>
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded text-xs font-bold">
                        <Star size={12} fill="currentColor" /> {supplier.rating}
                    </div>
                </div>
                
                <div className="space-y-3 text-sm text-slate-600 mb-6">
                    <div className="flex items-center gap-3">
                        <Mail size={16} className="text-slate-400" /> {supplier.email}
                    </div>
                    <div className="flex items-center gap-3">
                        <Phone size={16} className="text-slate-400" /> {supplier.contact}
                    </div>
                    <div className="flex items-center gap-3">
                        <MapPin size={16} className="text-slate-400" /> {supplier.address}
                    </div>
                </div>

                {isAdmin && (
                    <div className="flex gap-2 border-t border-slate-100 pt-4">
                        <button 
                            onClick={() => openEdit(supplier)}
                            className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors"
                        >
                            <Edit size={16} /> Edit
                        </button>
                        <button 
                            onClick={() => handleDelete(supplier.id)}
                            className="flex-1 flex items-center justify-center gap-2 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
                        >
                            <Trash2 size={16} /> Remove
                        </button>
                    </div>
                )}
            </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 animate-in fade-in zoom-in duration-200">
                <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Supplier' : 'Add New Supplier'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                        <input required type="text" className="w-full border p-2 rounded-lg" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
                             <input required type="email" className="w-full border p-2 rounded-lg" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                        </div>
                         <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Phone/Contact</label>
                             <input required type="text" className="w-full border p-2 rounded-lg" value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                        <input required type="text" className="w-full border p-2 rounded-lg" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Rating (1-5)</label>
                        <input required type="number" min="1" max="5" step="0.1" className="w-full border p-2 rounded-lg" value={formData.rating} onChange={e => setFormData({...formData, rating: parseFloat(e.target.value)})} />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-white rounded-lg hover:opacity-90" style={{backgroundColor: companyConfig.primaryColor}}>Save Supplier</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;