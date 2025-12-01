
import React, { createContext, useContext, useState } from 'react';
import { User, CompanyConfig, InventoryItem, Order, Shipment, Supplier, StockMovement, QualityLog, Vehicle, Customer, Warehouse, Notification } from '../types';
import { DEFAULT_CONFIG, MOCK_INVENTORY, MOCK_ORDERS, MOCK_SHIPMENTS, MOCK_SUPPLIERS, MOCK_USERS, MOCK_MOVEMENTS, MOCK_QUALITY_LOGS, MOCK_VEHICLES, MOCK_CUSTOMERS, MOCK_WAREHOUSES } from '../constants';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: string) => void;
  
  companyConfig: CompanyConfig;
  updateConfig: (config: Partial<CompanyConfig>) => void;
  
  inventory: InventoryItem[];
  updateInventory: (items: InventoryItem[]) => void;
  stockMovements: StockMovement[];
  addStockMovement: (movement: StockMovement) => void;
  qualityLogs: QualityLog[];
  addQualityLog: (log: QualityLog) => void;
  
  orders: Order[];
  updateOrders: (orders: Order[]) => void;
  processInboundOrder: (orderId: string, batchNo: string, expiryDate: string, performedBy: string) => void;
  processOutboundOrder: (orderId: string, performedBy: string) => void;

  shipments: Shipment[];
  addShipment: (shipment: Shipment) => void;
  updateShipmentStatus: (shipmentId: string, status: Shipment['status']) => void;
  updateShipmentProof: (shipmentId: string, proofUrl: string) => void;
  vehicles: Vehicle[];
  updateVehicles: (vehicles: Vehicle[]) => void;
  
  suppliers: Supplier[];
  updateSuppliers: (suppliers: Supplier[]) => void;
  customers: Customer[];
  updateCustomers: (customers: Customer[]) => void;

  warehouses: Warehouse[];
  
  notification: Notification | null;
  showNotification: (message: string, type: 'success' | 'error') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [companyConfig, setCompanyConfig] = useState<CompanyConfig>(DEFAULT_CONFIG);
  
  // Warehouse State
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(MOCK_MOVEMENTS);
  const [qualityLogs, setQualityLogs] = useState<QualityLog[]>(MOCK_QUALITY_LOGS);
  
  // Logistics & Commercial State
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [shipments, setShipments] = useState<Shipment[]>(MOCK_SHIPMENTS);
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(MOCK_WAREHOUSES);

  // Notification State
  const [notification, setNotification] = useState<Notification | null>(null);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const login = (username: string, password: string) => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      showNotification(`Welcome back, ${user.name}!`);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    showNotification('Logged out successfully');
  };

  const addUser = (user: User) => {
    // FIX: Use functional update to ensure latest state
    setUsers(prev => [...prev, { ...user, id: `u${Date.now()}` }]);
    showNotification(`User ${user.name} added successfully`);
  };

  const updateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (currentUser?.id === updatedUser.id) {
        setCurrentUser(updatedUser);
    }
    showNotification('User profile updated');
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    showNotification('User removed from system', 'error');
  };

  const updateConfig = (config: Partial<CompanyConfig>) => {
    setCompanyConfig(prev => ({ ...prev, ...config }));
    showNotification('System configuration saved');
  };

  const updateInventory = (newInventory: InventoryItem[]) => {
    setInventory(newInventory);
    // Notification handled by caller if needed, or generic update
  };

  const addStockMovement = (movement: StockMovement) => {
    setStockMovements(prev => [movement, ...prev]);
  };

  const addQualityLog = (log: QualityLog) => {
    setQualityLogs(prev => [log, ...prev]);
    showNotification(`Quality check logged for batch ${log.batchNo}`);
  };

  const updateOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    showNotification('Order status updated');
  };

  const updateVehicles = (newVehicles: Vehicle[]) => {
    setVehicles(newVehicles);
    showNotification('Vehicle fleet updated');
  };

  const updateSuppliers = (newSuppliers: Supplier[]) => {
    setSuppliers(newSuppliers);
    showNotification('Supplier list updated');
  };

  const updateCustomers = (newCustomers: Customer[]) => {
      setCustomers(newCustomers);
  };

  const addShipment = (shipment: Shipment) => {
      setShipments(prev => [shipment, ...prev]);
      showNotification('New shipment created and dispatched');
  };

  const updateShipmentStatus = (shipmentId: string, status: Shipment['status']) => {
    setShipments(prev => prev.map(s => s.id === shipmentId ? { ...s, status } : s));
    
    // Auto update order status if delivered
    if (status === 'Delivered') {
        const shipment = shipments.find(s => s.id === shipmentId);
        if (shipment) {
            setOrders(prev => prev.map(o => o.id === shipment.orderId ? { ...o, status: 'Delivered' } : o));
            // Update vehicle status back to Available
             if (shipment.vehicleId) {
                setVehicles(prev => prev.map(v => v.id === shipment.vehicleId ? { ...v, status: 'Available' } : v));
            }
        }
        showNotification('Shipment marked as Delivered');
    } else if (status === 'In-Transit') {
        // Update vehicle status to In-Transit
        const shipment = shipments.find(s => s.id === shipmentId);
        if (shipment && shipment.vehicleId) {
            setVehicles(prev => prev.map(v => v.id === shipment.vehicleId ? { ...v, status: 'In-Transit' } : v));
        }
        showNotification('Delivery started. Vehicle marked In-Transit.');
    } else {
        showNotification(`Shipment status updated to ${status}`);
    }
  };

  const updateShipmentProof = (shipmentId: string, proofUrl: string) => {
      setShipments(prev => prev.map(s => s.id === shipmentId ? { ...s, proofOfDelivery: proofUrl } : s));
      showNotification('Proof of Delivery uploaded successfully');
  };

  // Logic: When Warehouse receives a purchase order
  const processInboundOrder = (orderId: string, batchNo: string, expiryDate: string, performedBy: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // 1. Create new inventory items (batches) with 'Quarantine' status for QC
    const newItems: InventoryItem[] = order.items.map((item, idx) => ({
        id: `inv-${Date.now()}-${idx}`,
        productId: item.productId,
        batchNo: batchNo,
        quantity: item.quantity,
        location: 'Received Zone', // Default
        expiryDate: expiryDate,
        status: 'Quarantine', // AUTOMATICALLY TO QC TAB
        inDate: new Date().toISOString().split('T')[0]
    }));

    // 2. Add Stock Movements
    const newMovements: StockMovement[] = order.items.map((item, idx) => ({
        id: `mv-${Date.now()}-${idx}`,
        productId: item.productId,
        type: 'IN',
        quantity: item.quantity,
        reason: `PO #${orderId} Received (Pending QC)`,
        date: new Date().toISOString().split('T')[0],
        performedBy,
        referenceId: orderId
    }));

    // 3. Update State
    setInventory(prev => [...prev, ...newItems]);
    setStockMovements(prev => [...newMovements, ...prev]);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Received' } : o));
    
    showNotification(`Order #${orderId} received. Stock added to Quarantine.`);
  };

  // Logic: When Logistics dispatches a sales order
  const processOutboundOrder = (orderId: string, performedBy: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    let tempInventory = [...inventory];
    const newMovements: StockMovement[] = [];

    // FIFO Logic: Deduct from oldest viable batches first
    order.items.forEach(orderItem => {
        let remainingToDeduct = orderItem.quantity;
        
        // Find batches for this product, sorted by expiry (oldest first)
        const batches = tempInventory
            .filter(i => i.productId === orderItem.productId && i.quantity > 0 && i.status === 'Good')
            .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

        for (const batch of batches) {
            if (remainingToDeduct <= 0) break;

            const deductAmount = Math.min(batch.quantity, remainingToDeduct);
            
            // Deduct from batch
            const batchIndex = tempInventory.findIndex(i => i.id === batch.id);
            if (batchIndex > -1) {
                tempInventory[batchIndex] = {
                    ...tempInventory[batchIndex],
                    quantity: tempInventory[batchIndex].quantity - deductAmount
                };
            }

            // Create movement log
            newMovements.push({
                id: `mv-out-${Date.now()}-${Math.random()}`,
                productId: orderItem.productId,
                type: 'OUT',
                quantity: deductAmount,
                reason: `Sales Order #${orderId}`,
                date: new Date().toISOString().split('T')[0],
                performedBy,
                referenceId: orderId
            });

            remainingToDeduct -= deductAmount;
        }
    });

    setInventory(tempInventory);
    setStockMovements(prev => [...newMovements, ...prev]);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Shipped' } : o));
    showNotification(`Order #${orderId} dispatched and inventory adjusted.`);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      login,
      logout,
      addUser,
      updateUser,
      deleteUser,
      companyConfig,
      updateConfig,
      inventory,
      updateInventory,
      stockMovements,
      addStockMovement,
      qualityLogs,
      addQualityLog,
      orders,
      updateOrders,
      processInboundOrder,
      processOutboundOrder,
      shipments,
      addShipment,
      updateShipmentStatus,
      updateShipmentProof,
      vehicles,
      updateVehicles,
      suppliers,
      updateSuppliers,
      customers,
      updateCustomers,
      warehouses,
      notification,
      showNotification
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
};
