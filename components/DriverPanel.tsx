
import React, { useState } from 'react';
import { useApp } from '../services/AppContext';
import { MOCK_PRODUCTS } from '../constants';
import { Truck, MapPin, CheckCircle, Printer, Box, Camera, PlayCircle, Eye, Upload } from 'lucide-react';
import { Shipment, Order } from '../types';

const DriverPanel: React.FC = () => {
  const { shipments, vehicles, orders, updateShipmentStatus, updateShipmentProof, companyConfig, currentUser, customers } = useApp();
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [isPodOpen, setIsPodOpen] = useState(false);
  
  // Proof Upload State
  const [proofImage, setProofImage] = useState<string | null>(null);

  // Find vehicle assigned to current driver user (by name match for now, ideally ID)
  const myVehicle = vehicles.find(v => v.driverName === currentUser?.name);
  
  // Get shipments for this vehicle
  const myShipments = shipments.filter(s => s.vehicleId === myVehicle?.id);

  const getProductName = (id: string) => MOCK_PRODUCTS.find(p => p.id === id)?.name || id;
  const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || id;
  const getCustomerAddress = (id: string) => customers.find(c => c.id === id)?.address || '';

  const getOrderDetails = (orderId: string) => orders.find(o => o.id === orderId);

  const handleStatusChange = (id: string, newStatus: Shipment['status']) => {
      let msg = '';
      if (newStatus === 'In-Transit') msg = 'Start delivery route for this shipment?';
      if (newStatus === 'Delivered') msg = 'Mark this shipment as Delivered? This will complete the order.';

      if (confirm(msg)) {
        updateShipmentStatus(id, newStatus);
      }
  };

  const handleOpenPod = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setProofImage(shipment.proofOfDelivery || null);
    setIsPodOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            setProofImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    }
  };

  const saveProof = () => {
    if (selectedShipment && proofImage) {
        updateShipmentProof(selectedShipment.id, proofImage);
        // Optional: Auto mark delivered if proof uploaded?
        // updateShipmentStatus(selectedShipment.id, 'Delivered');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!myVehicle) {
      return (
          <div className="p-10 text-center">
              <Truck size={48} className="mx-auto text-slate-300 mb-4"/>
              <h2 className="text-xl font-bold text-slate-700">No Vehicle Assigned</h2>
              <p className="text-slate-500">Please contact the Logistics Manager to be assigned to a vehicle.</p>
          </div>
      );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-slate-900">Driver Portal</h2>
            <p className="text-slate-500">Vehicle: <span className="font-semibold text-slate-800">{myVehicle.plateNumber}</span> ({myVehicle.type})</p>
        </div>
        <div className="bg-blue-50 text-blue-800 px-4 py-2 rounded-lg font-bold">
            {myShipments.filter(s => s.status === 'In-Transit').length} Active Deliveries
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {myShipments.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border border-slate-100">
                <p className="text-slate-500">No shipments assigned to your vehicle yet.</p>
            </div>
        ) : (
            myShipments.map(shipment => {
                const order = getOrderDetails(shipment.orderId);
                const isDelivered = shipment.status === 'Delivered';
                return (
                    <div key={shipment.id} className={`bg-white rounded-xl shadow-sm border p-6 transition-all ${isDelivered ? 'border-green-100 bg-green-50/30' : 'border-slate-100'}`}>
                        <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-6">
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide
                                        ${isDelivered ? 'bg-green-100 text-green-700' : 
                                          shipment.status === 'In-Transit' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                                        {shipment.status}
                                    </span>
                                    <span className="text-slate-400 text-sm">#{shipment.id}</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">{getCustomerName(order?.customerId || '')}</h3>
                                <div className="flex items-center gap-2 text-slate-500 mt-1">
                                    <MapPin size={16}/> {getCustomerAddress(order?.customerId || '')}
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button 
                                    onClick={() => handleOpenPod(shipment)}
                                    className="flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 text-slate-700 font-medium shadow-sm"
                                >
                                    <Eye size={18} /> View / Upload Proof
                                </button>
                                
                                {shipment.status === 'Loading' && (
                                    <button 
                                        onClick={() => handleStatusChange(shipment.id, 'In-Transit')}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm"
                                    >
                                        <PlayCircle size={18} /> Start Delivery
                                    </button>
                                )}

                                {shipment.status === 'In-Transit' && (
                                    <button 
                                        onClick={() => handleStatusChange(shipment.id, 'Delivered')}
                                        className="flex items-center gap-2 px-4 py-2 text-white rounded-lg hover:opacity-90 font-medium shadow-sm"
                                        style={{ backgroundColor: companyConfig.primaryColor }}
                                    >
                                        <CheckCircle size={18} /> Mark Delivered
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2"><Box size={16}/> Cargo Manifest</h4>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {order?.items.map((item, idx) => (
                                    <li key={idx} className="text-sm flex justify-between bg-white p-2 rounded border border-slate-100">
                                        <span className="text-slate-700">{getProductName(item.productId)}</span>
                                        <span className="font-mono font-bold">x{item.quantity}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                );
            })
        )}
      </div>

      {/* Proof of Delivery / View Details Modal */}
      {isPodOpen && selectedShipment && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4 overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
             <div className="bg-white w-full max-w-2xl p-8 shadow-2xl rounded-xl print:shadow-none print:w-full">
                {/* Printable Header */}
                <div className="border-b-2 border-slate-800 pb-6 mb-6 flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 uppercase tracking-widest">Proof of Delivery</h1>
                        <p className="text-slate-500 mt-1">Receipt #{selectedShipment.id}</p>
                    </div>
                    <div className="text-right">
                        <h2 className="font-bold text-lg">{companyConfig.name}</h2>
                        <p className="text-sm text-slate-500 whitespace-pre-wrap max-w-[200px]">{companyConfig.address}</p>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div>
                        <p className="text-xs uppercase text-slate-400 font-bold mb-1">Delivered To:</p>
                        <p className="font-bold text-lg">{getCustomerName(getOrderDetails(selectedShipment.orderId)?.customerId || '')}</p>
                        <p className="text-slate-600">{getCustomerAddress(getOrderDetails(selectedShipment.orderId)?.customerId || '')}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs uppercase text-slate-400 font-bold mb-1">Delivery Details:</p>
                        <p><span className="text-slate-500">Date:</span> <span className="font-medium">{new Date().toLocaleDateString()}</span></p>
                        <p><span className="text-slate-500">Order Ref:</span> <span className="font-medium">#{selectedShipment.orderId}</span></p>
                        <p><span className="text-slate-500">Vehicle:</span> <span className="font-medium">{myVehicle.plateNumber}</span></p>
                        <p><span className="text-slate-500">Status:</span> <span className="font-bold uppercase text-slate-900">{selectedShipment.status}</span></p>
                    </div>
                </div>

                {/* Items Table */}
                <table className="w-full mb-8 border-collapse">
                    <thead>
                        <tr className="border-b-2 border-slate-200">
                            <th className="text-left py-2 font-bold text-slate-700">Description</th>
                            <th className="text-right py-2 font-bold text-slate-700">Qty</th>
                            <th className="text-right py-2 font-bold text-slate-700">Check</th>
                        </tr>
                    </thead>
                    <tbody>
                        {getOrderDetails(selectedShipment.orderId)?.items.map((item, idx) => (
                            <tr key={idx} className="border-b border-slate-100">
                                <td className="py-3 text-slate-800">{getProductName(item.productId)}</td>
                                <td className="py-3 text-right font-mono">{item.quantity}</td>
                                <td className="py-3 text-right"><div className="w-4 h-4 border border-slate-300 inline-block"></div></td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Proof of Delivery Image Section */}
                <div className="mb-8 p-4 bg-slate-50 rounded-lg border border-slate-100 print:bg-white print:border-slate-300">
                    <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <Camera size={20}/> Photo Proof
                    </h3>
                    
                    {proofImage ? (
                        <div className="relative">
                            <img src={proofImage} alt="Proof of Delivery" className="w-full max-h-64 object-contain rounded-lg border border-slate-200" />
                            {/* Allow re-upload only if not just viewing pure POD */}
                            <label className="block mt-2 text-center text-sm text-blue-600 cursor-pointer hover:underline print:hidden">
                                Change Photo
                                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                            </label>
                        </div>
                    ) : (
                        <div className="text-center py-8 border-2 border-dashed border-slate-300 rounded-lg print:hidden">
                            <Upload className="mx-auto text-slate-400 mb-2" size={32} />
                            <p className="text-slate-500 text-sm mb-4">No proof uploaded yet.</p>
                            <label className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 text-sm font-medium cursor-pointer hover:bg-slate-50 shadow-sm">
                                Upload Photo
                                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                            </label>
                        </div>
                    )}
                    {/* Placeholder for Print View if no image */}
                    {!proofImage && <div className="hidden print:block h-32 border border-slate-300 rounded-lg flex items-center justify-center text-slate-400 text-sm italic">No Photo Proof Attached</div>}
                </div>

                {/* Signatures */}
                <div className="grid grid-cols-2 gap-12 mt-8 pt-8 border-t border-slate-100">
                    <div>
                        <div className="border-b border-slate-300 h-12 mb-2"></div>
                        <p className="text-xs uppercase font-bold text-slate-500">Received By (Signature)</p>
                    </div>
                    <div>
                        <div className="border-b border-slate-300 h-12 mb-2 flex items-end pb-1 font-script text-xl">{currentUser?.name}</div>
                        <p className="text-xs uppercase font-bold text-slate-500">Delivered By (Driver)</p>
                    </div>
                </div>

                {/* Footer Actions (Hidden when printing) */}
                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center print:hidden">
                    <button onClick={() => setIsPodOpen(false)} className="px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700">Close</button>
                    
                    <div className="flex gap-3">
                         {proofImage && proofImage !== selectedShipment.proofOfDelivery && (
                            <button 
                                onClick={saveProof}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                            >
                                <Upload size={18} /> Save Proof
                            </button>
                        )}
                        <button onClick={handlePrint} className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 flex items-center gap-2">
                            <Printer size={18} /> Print Receipt
                        </button>
                    </div>
                </div>
             </div>
        </div>
      )}
    </div>
  );
};

export default DriverPanel;
