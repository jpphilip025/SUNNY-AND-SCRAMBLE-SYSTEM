import React, { useState } from 'react';
import { useApp } from '../services/AppContext';
import { MOCK_PRODUCTS } from '../constants';
import { AlertTriangle, CheckCircle, Search, Filter, Plus, ClipboardList, ArrowRightLeft, Activity, Archive, PackageCheck } from 'lucide-react';
import { exportToCSV } from '../utils/exportUtils';
import { InventoryItem, StockMovement, QualityLog } from '../types';

const Inventory: React.FC = () => {
  const { inventory, updateInventory, stockMovements, addStockMovement, qualityLogs, addQualityLog, companyConfig, currentUser, orders, processInboundOrder } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'stock' | 'movements' | 'qc' | 'receiving'>('stock');

  // Receiving Modal State
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [receiveData, setReceiveData] = useState({ orderId: '', batchNo: '', expiryDate: '' });

  const getProductName = (id: string) => MOCK_PRODUCTS.find(p => p.id === id)?.name || id;

  // -- Helpers --
  const filteredInventory = inventory.filter(item => 
    getProductName(item.productId).toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.batchNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMovements = stockMovements.filter(m => 
    getProductName(m.productId).toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.reason.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredQC = qualityLogs.filter(q => 
    q.batchNo.toLowerCase().includes(searchTerm.toLowerCase()) || 
    getProductName(q.productId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const receivingOrders = orders.filter(o => o.type === 'PURCHASE' && o.status === 'Approved');
  
  // Pending QC Items (Automatically added from receiving)
  const pendingQCItems = inventory.filter(i => i.status === 'Quarantine');

  // -- Modals/Forms --
  const handleQC = (batchNo: string, productId: string) => {
    const result = confirm("Did this batch pass quality inspection? OK = Pass, Cancel = Fail") ? 'PASS' : 'FAIL';
    const newLog: QualityLog = {
        id: `ql${Date.now()}`,
        batchNo,
        productId,
        checkDate: new Date().toISOString().split('T')[0],
        inspector: currentUser?.name || 'Inspector',
        result,
        notes: result === 'PASS' ? 'Routine check OK' : 'Issues detected',
        parameters: { temperature: 4.0 }
    };
    addQualityLog(newLog);
    
    // Auto-update status based on QC Result
    const newStatus = result === 'PASS' ? 'Good' : 'Expired'; // Fail moves to Expired/Bad
    updateInventory(inventory.map(i => i.batchNo === batchNo ? { ...i, status: newStatus } : i));
  };

  const openReceiveModal = (orderId: string) => {
    setReceiveData({ orderId, batchNo: `B-${new Date().getFullYear()}${Math.floor(Math.random()*1000)}`, expiryDate: '' });
    setIsReceiveModalOpen(true);
  };

  const submitReceive = (e: React.FormEvent) => {
    e.preventDefault();
    if (receiveData.orderId && receiveData.batchNo && receiveData.expiryDate) {
        processInboundOrder(receiveData.orderId, receiveData.batchNo, receiveData.expiryDate, currentUser?.name || 'Warehouse Staff');
        setIsReceiveModalOpen(false);
        alert(`Order #${receiveData.orderId} received. Items moved to Quality Control (Quarantine).`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Warehouse Operations</h2>
          <p className="text-slate-500">Inventory control, movements, and quality assurance</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => exportToCSV(activeTab === 'stock' ? filteredInventory : activeTab === 'movements' ? filteredMovements : filteredQC, 'Warehouse_Report')}
                className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700"
            >
                Export CSV
            </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button onClick={() => setActiveTab('stock')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'stock' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            <ClipboardList size={16}/> Stock Levels
        </button>
        <button onClick={() => setActiveTab('receiving')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'receiving' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            <PackageCheck size={16}/> Receiving <span className="bg-amber-100 text-amber-800 text-xs px-1.5 rounded-full">{receivingOrders.length}</span>
        </button>
        <button onClick={() => setActiveTab('movements')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'movements' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            <ArrowRightLeft size={16}/> Movements
        </button>
        <button onClick={() => setActiveTab('qc')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'qc' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            <Activity size={16}/> Quality Control <span className="bg-red-100 text-red-800 text-xs px-1.5 rounded-full">{pendingQCItems.length}</span>
        </button>
      </div>

      {/* Search - Hidden on Receiving tab to simplify */}
      {activeTab !== 'receiving' && (
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
                type="text" 
                placeholder="Search batch, product, or ID..."
                className="w-full md:w-96 pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      )}

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        
        {/* TAB: STOCK LEVELS */}
        {activeTab === 'stock' && (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="p-4 text-sm font-semibold text-slate-600">Batch No</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Product</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Quantity</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Location</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Expiry</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredInventory.map(item => (
                            <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-4 font-mono text-sm">{item.batchNo}</td>
                                <td className="p-4 font-medium text-slate-900">{getProductName(item.productId)}</td>
                                <td className="p-4">{item.quantity}</td>
                                <td className="p-4 text-slate-600">{item.location}</td>
                                <td className="p-4 text-slate-600">{item.expiryDate}</td>
                                <td className="p-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold
                                        ${item.status === 'Good' ? 'bg-green-100 text-green-700' : 
                                          item.status === 'Quarantine' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                                        {item.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}

        {/* TAB: RECEIVING (New) */}
        {activeTab === 'receiving' && (
             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="p-4 text-sm font-semibold text-slate-600">Order ID</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Date</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Items Expected</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {receivingOrders.length === 0 ? (
                            <tr><td colSpan={4} className="p-8 text-center text-slate-500">No pending approved orders.</td></tr>
                        ) : receivingOrders.map(order => (
                            <tr key={order.id} className="hover:bg-slate-50">
                                <td className="p-4 font-mono text-sm">#{order.id}</td>
                                <td className="p-4 text-slate-600">{order.date}</td>
                                <td className="p-4">
                                    {order.items.map((i, idx) => (
                                        <div key={idx}>{getProductName(i.productId)} (x{i.quantity})</div>
                                    ))}
                                </td>
                                <td className="p-4">
                                    <button 
                                        onClick={() => openReceiveModal(order.id)}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700 shadow-sm"
                                    >
                                        <PackageCheck size={14}/> Receive Stock
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}

        {/* TAB: MOVEMENTS */}
        {activeTab === 'movements' && (
             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="p-4 text-sm font-semibold text-slate-600">Date</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Type</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Product</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Quantity</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">Reason</th>
                            <th className="p-4 text-sm font-semibold text-slate-600">User</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredMovements.map(mov => (
                            <tr key={mov.id} className="hover:bg-slate-50">
                                <td className="p-4 text-slate-600">{mov.date}</td>
                                <td className="p-4">
                                    <span className={`font-bold text-xs px-2 py-1 rounded 
                                        ${mov.type === 'IN' ? 'bg-green-100 text-green-700' : 
                                          mov.type === 'OUT' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                                        {mov.type}
                                    </span>
                                </td>
                                <td className="p-4 font-medium text-slate-900">{getProductName(mov.productId)}</td>
                                <td className="p-4">{mov.quantity}</td>
                                <td className="p-4 text-slate-600">{mov.reason}</td>
                                <td className="p-4 text-slate-500 text-sm">{mov.performedBy}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}

        {/* TAB: QUALITY CONTROL */}
        {activeTab === 'qc' && (
             <div className="space-y-6 p-4">
                 {/* Pending Inspections Section */}
                 {pendingQCItems.length > 0 && (
                     <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                         <h3 className="font-bold text-amber-800 flex items-center gap-2 mb-3">
                             <AlertTriangle size={18}/> Pending Inspections (Quarantine)
                         </h3>
                         <div className="overflow-x-auto">
                            <table className="w-full text-left bg-white rounded-lg overflow-hidden shadow-sm">
                                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                                    <tr>
                                        <th className="p-3">Batch</th>
                                        <th className="p-3">Product</th>
                                        <th className="p-3">Quantity</th>
                                        <th className="p-3">Received On</th>
                                        <th className="p-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {pendingQCItems.map(item => (
                                        <tr key={item.id}>
                                            <td className="p-3 font-mono text-sm">{item.batchNo}</td>
                                            <td className="p-3">{getProductName(item.productId)}</td>
                                            <td className="p-3">{item.quantity}</td>
                                            <td className="p-3">{item.inDate}</td>
                                            <td className="p-3">
                                                <button 
                                                    onClick={() => handleQC(item.batchNo, item.productId)}
                                                    className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700"
                                                >
                                                    Inspect Now
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                         </div>
                     </div>
                 )}

                {/* History */}
                <h3 className="font-bold text-slate-900 mt-4">Inspection History</h3>
                <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-slate-100">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-slate-600">Check Date</th>
                                <th className="p-4 text-sm font-semibold text-slate-600">Batch</th>
                                <th className="p-4 text-sm font-semibold text-slate-600">Product</th>
                                <th className="p-4 text-sm font-semibold text-slate-600">Result</th>
                                <th className="p-4 text-sm font-semibold text-slate-600">Inspector</th>
                                <th className="p-4 text-sm font-semibold text-slate-600">Notes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredQC.map(qc => (
                                <tr key={qc.id} className="hover:bg-slate-50">
                                    <td className="p-4 text-slate-600">{qc.checkDate}</td>
                                    <td className="p-4 font-mono text-sm">{qc.batchNo}</td>
                                    <td className="p-4 text-slate-900">{getProductName(qc.productId)}</td>
                                    <td className="p-4">
                                        <span className={`font-bold text-xs px-2 py-1 rounded 
                                            ${qc.result === 'PASS' ? 'bg-green-100 text-green-700' : 
                                            qc.result === 'FAIL' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                            {qc.result}
                                        </span>
                                    </td>
                                    <td className="p-4 text-slate-500 text-sm">{qc.inspector}</td>
                                    <td className="p-4 text-slate-600 italic">"{qc.notes}"</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

      </div>

      {/* RECEIVE MODAL */}
      {isReceiveModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
                <h3 className="text-xl font-bold mb-4">Receive Stock from Order</h3>
                <form onSubmit={submitReceive} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Assign Batch Number</label>
                        <input required type="text" className="w-full border p-2 rounded-lg" value={receiveData.batchNo} onChange={e => setReceiveData({...receiveData, batchNo: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Set Expiry Date</label>
                        <input required type="date" className="w-full border p-2 rounded-lg" value={receiveData.expiryDate} onChange={e => setReceiveData({...receiveData, expiryDate: e.target.value})} />
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-700">
                        <p>This will automatically add stock to the inventory as "Quarantine" and add a task to Quality Control.</p>
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={() => setIsReceiveModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-white rounded-lg hover:opacity-90" style={{backgroundColor: companyConfig.primaryColor}}>Confirm & Send to QC</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;