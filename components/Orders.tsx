import React, { useState } from 'react';
import { useApp } from '../services/AppContext';
import { MOCK_PRODUCTS } from '../constants';
import { ShoppingBag, Eye, CheckCircle, XCircle, Search, Plus, TrendingUp, TrendingDown, Truck } from 'lucide-react';
import { exportToCSV } from '../utils/exportUtils';
import { Order } from '../types';

const Orders: React.FC = () => {
  const { orders, updateOrders, suppliers, customers, companyConfig, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'purchase' | 'sales'>('purchase');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Creation Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newOrderData, setNewOrderData] = useState<{
    partnerId: string, 
    items: { productId: string, quantity: number }[]
  }>({ partnerId: '', items: [] });

  // Helpers
  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || id;
  const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || id;
  const getProductName = (id: string) => MOCK_PRODUCTS.find(p => p.id === id)?.name || id;

  const handleStatusUpdate = (orderId: string, newStatus: any) => {
    updateOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const filteredOrders = orders.filter(o => {
    const matchesTab = activeTab === 'purchase' ? o.type === 'PURCHASE' : o.type === 'SALES';
    const matchesSearch = o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (o.type === 'PURCHASE' ? getSupplierName(o.supplierId || '') : getCustomerName(o.customerId || '')).toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleCreateOrder = () => {
    if (!newOrderData.partnerId || newOrderData.items.length === 0) return;

    const totalCost = newOrderData.items.reduce((acc, item) => acc + (item.quantity * 10), 0); // Mock cost calc

    const newOrder: Order = {
        id: `ord-${Date.now()}`,
        type: activeTab === 'purchase' ? 'PURCHASE' : 'SALES',
        supplierId: activeTab === 'purchase' ? newOrderData.partnerId : undefined,
        customerId: activeTab === 'sales' ? newOrderData.partnerId : undefined,
        status: 'Pending',
        date: new Date().toISOString().split('T')[0],
        items: newOrderData.items,
        totalCost: totalCost
    };

    updateOrders([newOrder, ...orders]);
    setIsModalOpen(false);
    setNewOrderData({ partnerId: '', items: [] });
  };

  const addItemToNewOrder = () => {
    setNewOrderData(prev => ({ ...prev, items: [...prev.items, { productId: MOCK_PRODUCTS[0].id, quantity: 1 }] }));
  };

  const updateNewOrderItem = (index: number, field: 'productId' | 'quantity', value: string | number) => {
    const updatedItems = [...newOrderData.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setNewOrderData({ ...newOrderData, items: updatedItems });
  };

  const getStatusColor = (status: string) => {
    switch(status) {
        case 'Delivered': 
        case 'Received': return 'bg-green-100 text-green-700';
        case 'Approved': return 'bg-blue-100 text-blue-700';
        case 'Shipped': return 'bg-purple-100 text-purple-700';
        case 'Pending': return 'bg-yellow-100 text-yellow-700';
        case 'Cancelled': 
        case 'Rejected': return 'bg-red-100 text-red-700';
        default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Order Management</h2>
          <p className="text-slate-500">Manage inbound supplies and outbound sales</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => exportToCSV(filteredOrders, `${activeTab}_Orders_Report`)}
                className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700"
            >
                Export CSV
            </button>
            {(currentUser?.role === 'admin' || (activeTab === 'purchase' && currentUser?.role === 'warehouse') || (activeTab === 'sales' && currentUser?.role === 'warehouse')) && (
                 <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: companyConfig.primaryColor }}
                >
                    <Plus size={18} /> New {activeTab === 'purchase' ? 'Purchase' : 'Sales'} Order
                </button>
            )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button 
            onClick={() => setActiveTab('purchase')} 
            className={`flex items-center gap-2 px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'purchase' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
        >
            <TrendingDown size={16}/> Purchase Orders (Inbound)
        </button>
        <button 
            onClick={() => setActiveTab('sales')} 
            className={`flex items-center gap-2 px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'sales' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
        >
            <TrendingUp size={16}/> Sales Orders (Outbound)
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
            type="text" 
            placeholder={`Search ${activeTab} orders...`}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                    <th className="p-4 text-sm font-semibold text-slate-600">Order ID</th>
                    <th className="p-4 text-sm font-semibold text-slate-600">{activeTab === 'purchase' ? 'Supplier' : 'Customer'}</th>
                    <th className="p-4 text-sm font-semibold text-slate-600">Date</th>
                    <th className="p-4 text-sm font-semibold text-slate-600">Items</th>
                    <th className="p-4 text-sm font-semibold text-slate-600">Total Value</th>
                    <th className="p-4 text-sm font-semibold text-slate-600">Status</th>
                    <th className="p-4 text-sm font-semibold text-slate-600">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                    <tr><td colSpan={7} className="p-8 text-center text-slate-500">No orders found.</td></tr>
                ) : filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-mono text-sm font-medium">#{order.id.split('-')[1] || order.id}</td>
                        <td className="p-4 text-slate-900 font-medium">
                            {order.type === 'PURCHASE' ? getSupplierName(order.supplierId || '') : getCustomerName(order.customerId || '')}
                        </td>
                        <td className="p-4 text-slate-600">{order.date}</td>
                        <td className="p-4 text-slate-600">
                            <div className="text-xs">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="whitespace-nowrap">{getProductName(item.productId)} (x{item.quantity})</div>
                                ))}
                            </div>
                        </td>
                        <td className="p-4 font-medium">${order.totalCost.toLocaleString()}</td>
                        <td className="p-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                                {order.status}
                            </span>
                        </td>
                        <td className="p-4">
                            <div className="flex gap-2">
                                {/* Supplier Approval Logic */}
                                {activeTab === 'purchase' && (currentUser?.role === 'supplier' || currentUser?.role === 'admin') && order.status === 'Pending' && (
                                    <>
                                        <button title="Approve" onClick={() => handleStatusUpdate(order.id, 'Approved')} className="p-1.5 text-green-600 bg-green-50 rounded hover:bg-green-100"><CheckCircle size={16}/></button>
                                        <button title="Reject" onClick={() => handleStatusUpdate(order.id, 'Rejected')} className="p-1.5 text-red-600 bg-red-50 rounded hover:bg-red-100"><XCircle size={16}/></button>
                                    </>
                                )}
                                <button className="p-1.5 text-slate-400 hover:text-slate-600"><Eye size={16}/></button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>

      {/* CREATE ORDER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 animate-in fade-in zoom-in duration-200">
                <h3 className="text-xl font-bold mb-4">Create {activeTab === 'purchase' ? 'Purchase' : 'Sales'} Order</h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            {activeTab === 'purchase' ? 'Select Supplier' : 'Select Customer'}
                        </label>
                        <select 
                            className="w-full border p-2 rounded-lg"
                            value={newOrderData.partnerId}
                            onChange={(e) => setNewOrderData({...newOrderData, partnerId: e.target.value})}
                        >
                            <option value="">-- Select --</option>
                            {activeTab === 'purchase' 
                                ? suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                                : customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                            }
                        </select>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                             <label className="block text-sm font-medium text-slate-700">Order Items</label>
                             <button onClick={addItemToNewOrder} className="text-xs text-blue-600 font-bold">+ Add Item</button>
                        </div>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {newOrderData.items.map((item, idx) => (
                                <div key={idx} className="flex gap-2">
                                    <select 
                                        className="flex-1 border p-2 rounded-lg text-sm"
                                        value={item.productId}
                                        onChange={(e) => updateNewOrderItem(idx, 'productId', e.target.value)}
                                    >
                                        {MOCK_PRODUCTS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                    <input 
                                        type="number" 
                                        className="w-20 border p-2 rounded-lg text-sm"
                                        min="1"
                                        value={item.quantity}
                                        onChange={(e) => updateNewOrderItem(idx, 'quantity', parseInt(e.target.value))}
                                    />
                                </div>
                            ))}
                            {newOrderData.items.length === 0 && <p className="text-sm text-slate-400 italic">No items added yet.</p>}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                        <button onClick={handleCreateOrder} className="px-4 py-2 text-white rounded-lg hover:opacity-90" style={{backgroundColor: companyConfig.primaryColor}}>Create Order</button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Orders;