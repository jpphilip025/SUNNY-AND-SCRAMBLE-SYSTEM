
import React, { useState } from 'react';
import { useApp } from '../services/AppContext';
import { MapPin, Clock, Truck, Package, X, Plus, Edit, Trash2, User } from 'lucide-react';
import { Shipment, Order, Vehicle } from '../types';
import { MOCK_PRODUCTS } from '../constants';

const Logistics: React.FC = () => {
  const { shipments, vehicles, updateVehicles, orders, processOutboundOrder, addShipment, companyConfig, currentUser, customers, users } = useApp();
  const [activeTab, setActiveTab] = useState<'shipments' | 'dispatch' | 'fleet'>('dispatch');
  
  // Dispatch Modal
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [dispatchData, setDispatchData] = useState({ orderId: '', vehicleId: '', route: '' });

  // View Details Modal
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);

  // Vehicle Management Modal
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [vehicleFormData, setVehicleFormData] = useState<Partial<Vehicle>>({
      plateNumber: '', type: 'Refrigerated Truck', driverName: '', capacity: '', status: 'Available'
  });

  // Filter Sales Orders that are 'Pending'
  const pendingDispatches = orders.filter(o => o.type === 'SALES' && o.status === 'Pending');

  // Filter Users to get Drivers
  const drivers = users.filter(u => u.role === 'driver');

  const openDispatchModal = (orderId: string) => {
    setDispatchData({ orderId, vehicleId: '', route: '' });
    setIsDispatchModalOpen(true);
  };

  const getProductName = (id: string) => MOCK_PRODUCTS.find(p => p.id === id)?.name || id;
  const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || id;

  const handleViewDetails = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        setViewOrder(order);
        setIsViewModalOpen(true);
    }
  };

  const submitDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchData.vehicleId) return;

    const newShipment: Shipment = {
        id: `sh-${Date.now()}`,
        orderId: dispatchData.orderId,
        vehicleId: dispatchData.vehicleId,
        route: dispatchData.route || 'Standard Route',
        status: 'In-Transit',
        departureTime: new Date().toISOString(),
        estimatedArrival: 'TBD'
    };

    addShipment(newShipment);
    processOutboundOrder(dispatchData.orderId, currentUser?.name || 'Logistics Staff');
    setIsDispatchModalOpen(false);
    setActiveTab('shipments');
  };

  // -- Vehicle CRUD --
  const handleVehicleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (vehicleFormData.id) {
          // Edit
          updateVehicles(vehicles.map(v => v.id === vehicleFormData.id ? { ...v, ...vehicleFormData } as Vehicle : v));
      } else {
          // Add
          const newVehicle: Vehicle = {
              id: `v-${Date.now()}`,
              plateNumber: vehicleFormData.plateNumber || '',
              type: vehicleFormData.type || 'Refrigerated Truck',
              driverName: vehicleFormData.driverName || 'Unassigned',
              capacity: vehicleFormData.capacity || 'N/A',
              status: vehicleFormData.status || 'Available'
          };
          updateVehicles([...vehicles, newVehicle]);
      }
      setIsVehicleModalOpen(false);
      setVehicleFormData({ plateNumber: '', type: 'Refrigerated Truck', driverName: '', capacity: '', status: 'Available' });
  };

  const openVehicleModal = (vehicle?: Vehicle) => {
      if (vehicle) {
          setVehicleFormData(vehicle);
      } else {
          setVehicleFormData({ plateNumber: '', type: 'Refrigerated Truck', driverName: '', capacity: '', status: 'Available' });
      }
      setIsVehicleModalOpen(true);
  };

  const handleDeleteVehicle = (id: string) => {
      if(confirm('Are you sure you want to delete this vehicle?')) {
          updateVehicles(vehicles.filter(v => v.id !== id));
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Logistics & Dispatch</h2>
          <p className="text-slate-500">Track vehicle routes, delivery schedules, and fleet status</p>
        </div>
        {activeTab === 'fleet' && (
             <button 
                onClick={() => openVehicleModal()}
                className="flex items-center gap-2 px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity"
                style={{ backgroundColor: companyConfig.primaryColor }}
            >
                <Plus size={18} /> Add Vehicle
            </button>
        )}
      </div>

       {/* Tabs */}
       <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button onClick={() => setActiveTab('dispatch')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'dispatch' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            <Package size={16}/> Pending Dispatch <span className="bg-red-100 text-red-800 text-xs px-1.5 rounded-full">{pendingDispatches.length}</span>
        </button>
        <button onClick={() => setActiveTab('shipments')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'shipments' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            <Truck size={16}/> Active Shipments
        </button>
        <button onClick={() => setActiveTab('fleet')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'fleet' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>
            <Truck size={16}/> Fleet Management
        </button>
      </div>

      {activeTab === 'dispatch' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
             <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                        <th className="p-4 text-sm font-semibold text-slate-600">Order ID</th>
                        <th className="p-4 text-sm font-semibold text-slate-600">Date</th>
                        <th className="p-4 text-sm font-semibold text-slate-600">Total Items</th>
                        <th className="p-4 text-sm font-semibold text-slate-600">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {pendingDispatches.length === 0 ? (
                        <tr><td colSpan={4} className="p-8 text-center text-slate-500">No pending sales orders ready for dispatch.</td></tr>
                    ) : pendingDispatches.map(order => (
                        <tr key={order.id} className="hover:bg-slate-50">
                            <td className="p-4 font-mono text-sm">#{order.id}</td>
                            <td className="p-4 text-slate-600">{order.date}</td>
                            <td className="p-4">{order.items.reduce((acc, i) => acc + i.quantity, 0)} Units</td>
                            <td className="p-4">
                                <button 
                                    onClick={() => openDispatchModal(order.id)}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 shadow-sm"
                                >
                                    <Truck size={14}/> Dispatch
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      )}

      {activeTab === 'shipments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shipments.map(shipment => {
                const vehicle = vehicles.find(v => v.id === shipment.vehicleId);
                return (
                    <div key={shipment.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden group">
                        <div className="p-6 border-b border-slate-50">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-slate-100 transition-colors">
                                    <Truck className="text-slate-700" size={24} />
                                </div>
                                <span className={`px-2 py-1 rounded-md text-xs font-semibold
                                    ${shipment.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                                    shipment.status === 'In-Transit' ? 'bg-blue-100 text-blue-700' :
                                    'bg-slate-100 text-slate-700'}`}>
                                    {shipment.status}
                                </span>
                            </div>
                            <h3 className="font-bold text-slate-900 text-lg">{vehicle?.plateNumber || 'Unknown Vehicle'}</h3>
                            <p className="text-sm text-slate-500">Driver: {vehicle?.driverName || 'Unassigned'}</p>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex items-start gap-3">
                                <MapPin size={18} className="text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-slate-400 uppercase font-semibold">Route</p>
                                    <p className="text-sm font-medium text-slate-900">{shipment.route}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Clock size={18} className="text-slate-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-slate-400 uppercase font-semibold">Est. Arrival</p>
                                    <p className="text-sm font-medium text-slate-900">{shipment.estimatedArrival}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-between items-center">
                            <span className="text-xs text-slate-500">Order #{shipment.orderId}</span>
                            <button 
                                onClick={() => handleViewDetails(shipment.orderId)}
                                className="text-sm font-medium hover:underline" 
                                style={{ color: companyConfig.primaryColor }}
                            >
                                View Details
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
      )}

      {/* FLEET MANAGEMENT TAB */}
      {activeTab === 'fleet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map(vehicle => (
                <div key={vehicle.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-4 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                        <div className="flex items-center gap-3">
                             <div className="p-2 bg-white border border-slate-200 rounded-lg">
                                <Truck className="text-slate-700" size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">{vehicle.plateNumber}</h3>
                                <p className="text-xs text-slate-500">{vehicle.type}</p>
                            </div>
                        </div>
                        <div className="flex gap-1">
                             <button onClick={() => openVehicleModal(vehicle)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"><Edit size={16}/></button>
                             <button onClick={() => handleDeleteVehicle(vehicle.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                        </div>
                    </div>
                    <div className="p-4 space-y-3">
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 flex items-center gap-2"><User size={14}/> Driver</span>
                            <span className="font-medium text-slate-900">{vehicle.driverName || 'Unassigned'}</span>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500">Capacity</span>
                            <span className="font-medium text-slate-900">{vehicle.capacity}</span>
                         </div>
                         <div className="flex justify-between items-center text-sm pt-2 border-t border-slate-50">
                            <span className="text-slate-500">Status</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold
                                ${vehicle.status === 'Available' ? 'bg-green-100 text-green-700' : 
                                  vehicle.status === 'In-Transit' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                                {vehicle.status}
                            </span>
                         </div>
                    </div>
                </div>
            ))}
             {vehicles.length === 0 && (
                <div className="col-span-3 text-center p-10 bg-white border border-slate-100 rounded-xl">
                    <Truck size={40} className="mx-auto text-slate-300 mb-2"/>
                    <p className="text-slate-500">No vehicles in fleet. Add one to get started.</p>
                </div>
             )}
        </div>
      )}

      {/* Dispatch Modal */}
      {isDispatchModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
                <h3 className="text-xl font-bold mb-4">Create Shipment</h3>
                <form onSubmit={submitDispatch} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Select Vehicle</label>
                        <select required className="w-full border p-2 rounded-lg text-slate-900" value={dispatchData.vehicleId} onChange={e => setDispatchData({...dispatchData, vehicleId: e.target.value})}>
                            <option value="">-- Select Vehicle --</option>
                            {vehicles.filter(v => v.status === 'Available').map(v => (
                                <option key={v.id} value={v.id}>{v.plateNumber} ({v.type})</option>
                            ))}
                        </select>
                        {vehicles.filter(v => v.status === 'Available').length === 0 && <p className="text-xs text-red-500 mt-1">No vehicles available!</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Route / Destination</label>
                        <input type="text" className="w-full border p-2 rounded-lg text-slate-900" placeholder="e.g. City Center Route" value={dispatchData.route} onChange={e => setDispatchData({...dispatchData, route: e.target.value})} />
                    </div>
                    <div className="bg-amber-50 p-3 rounded-lg text-sm text-amber-800">
                        <p>Dispatching this order will automatically deduct items from inventory based on First-In-First-Out (FIFO) logic.</p>
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={() => setIsDispatchModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-white rounded-lg hover:opacity-90" style={{backgroundColor: companyConfig.primaryColor}}>Confirm Dispatch</button>
                    </div>
                </form>
             </div>
        </div>
      )}

      {/* Vehicle Modal */}
      {isVehicleModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
                <h3 className="text-xl font-bold mb-4">{vehicleFormData.id ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
                <form onSubmit={handleVehicleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Plate Number</label>
                        <input required type="text" className="w-full border p-2 rounded-lg text-slate-900" value={vehicleFormData.plateNumber} onChange={e => setVehicleFormData({...vehicleFormData, plateNumber: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                        <select className="w-full border p-2 rounded-lg text-slate-900" value={vehicleFormData.type} onChange={e => setVehicleFormData({...vehicleFormData, type: e.target.value as any})}>
                            <option value="Refrigerated Truck">Refrigerated Truck</option>
                            <option value="Van">Van</option>
                            <option value="Bike">Bike</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Assigned Driver</label>
                        <select className="w-full border p-2 rounded-lg text-slate-900" value={vehicleFormData.driverName} onChange={e => setVehicleFormData({...vehicleFormData, driverName: e.target.value})}>
                            <option value="">-- Select Driver --</option>
                            {drivers.map(d => (
                                <option key={d.id} value={d.name}>{d.name} ({d.username})</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-400 mt-1">Select from registered users with 'Driver' role.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Capacity</label>
                        <input type="text" placeholder="e.g. 5 Tons" className="w-full border p-2 rounded-lg text-slate-900" value={vehicleFormData.capacity} onChange={e => setVehicleFormData({...vehicleFormData, capacity: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Current Status</label>
                        <select className="w-full border p-2 rounded-lg text-slate-900" value={vehicleFormData.status} onChange={e => setVehicleFormData({...vehicleFormData, status: e.target.value as any})}>
                            <option value="Available">Available</option>
                            <option value="In-Transit">In-Transit</option>
                            <option value="Maintenance">Maintenance</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={() => setIsVehicleModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-white rounded-lg hover:opacity-90" style={{backgroundColor: companyConfig.primaryColor}}>Save Vehicle</button>
                    </div>
                </form>
             </div>
        </div>
      )}

      {/* View Details Modal */}
      {isViewModalOpen && viewOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200 relative">
                <button onClick={() => setIsViewModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={20}/></button>
                <h3 className="text-xl font-bold mb-2">Order Details #{viewOrder.id}</h3>
                <div className="space-y-4">
                    <div className="bg-slate-50 p-3 rounded-lg text-sm">
                        <p className="font-semibold text-slate-700">Customer:</p>
                        <p className="text-slate-600">{getCustomerName(viewOrder.customerId || '')}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-sm text-slate-700 mb-2">Items:</p>
                        <ul className="space-y-2">
                            {viewOrder.items.map((item, idx) => (
                                <li key={idx} className="flex justify-between text-sm border-b border-slate-100 pb-1">
                                    <span>{getProductName(item.productId)}</span>
                                    <span className="font-mono">x{item.quantity}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                        <span className="font-bold text-slate-700">Total Status:</span>
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">{viewOrder.status}</span>
                    </div>
                </div>
             </div>
        </div>
      )}
    </div>
  );
};

export default Logistics;
