
import { CompanyConfig, InventoryItem, Order, Product, Shipment, Supplier, User, StockMovement, QualityLog, Vehicle, Customer, Warehouse } from "./types";

export const DEFAULT_CONFIG: CompanyConfig = {
  name: "Sunny and Scramble Corporation",
  logoUrl: "https://img.icons8.com/external-flaticons-lineal-color-flat-icons/64/external-chicken-farm-flaticons-lineal-color-flat-icons-2.png",
  primaryColor: "#F59E0B", // Amber-500
  secondaryColor: "#111827", // Gray-900
  address: "123 Farm Lane, Coop City, AG 54321"
};

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Admin', role: 'admin', email: 'admin@poultry.com', username: 'admin', password: 'password' },
  { id: 'u2', name: 'Sam Supplier', role: 'supplier', email: 'supplier@feedco.com', username: 'supplier', password: 'password' },
  { id: 'u3', name: 'Will Warehouse', role: 'warehouse', email: 'warehouse@poultry.com', username: 'warehouse', password: 'password' },
  { id: 'u4', name: 'Larry Logistics', role: 'logistics', email: 'logistics@poultry.com', username: 'logistics', password: 'password' },
  { id: 'u5', name: 'John Driver', role: 'driver', email: 'john@trucks.com', username: 'driver1', password: 'password', warehouseId: 'wh-001' },
];

export const MOCK_WAREHOUSES: Warehouse[] = [
    { id: 'wh-001', name: 'Main Distribution Hub', location: 'New York, NY' },
    { id: 'wh-002', name: 'West Coast Cold Storage', location: 'Los Angeles, CA' },
    { id: 'wh-003', name: 'Midwest Grain Depot', location: 'Chicago, IL' },
];

export const MOCK_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Whole Chicken (Grade A)', sku: 'CHK-001', category: 'Meat', unit: 'kg' },
  { id: 'p2', name: 'Chicken Breast', sku: 'CHK-002', category: 'Meat', unit: 'kg' },
  { id: 'p3', name: 'Jumbo Eggs (Tray)', sku: 'EGG-001', category: 'Egg', unit: 'tray' },
  { id: 'p4', name: 'Layer Feed Premium', sku: 'FD-001', category: 'Feed', unit: 'bag' },
  { id: 'p5', name: 'Antibiotics (Poultry)', sku: 'MED-001', category: 'Medicine', unit: 'box' },
];

export const MOCK_INVENTORY: InventoryItem[] = [
  { id: 'inv1', productId: 'p1', batchNo: 'B-20231025', quantity: 500, location: 'Zone A-12', expiryDate: '2023-11-05', status: 'Good', inDate: '2023-10-25' },
  { id: 'inv2', productId: 'p1', batchNo: 'B-20231020', quantity: 120, location: 'Zone A-10', expiryDate: '2023-10-30', status: 'Good', inDate: '2023-10-20' },
  { id: 'inv3', productId: 'p3', batchNo: 'B-20231028', quantity: 1000, location: 'Zone B-05', expiryDate: '2023-11-28', status: 'Good', inDate: '2023-10-28' },
  { id: 'inv4', productId: 'p2', batchNo: 'B-20231001', quantity: 50, location: 'Zone Q-01', expiryDate: '2023-10-15', status: 'Expired', inDate: '2023-10-01' },
];

export const MOCK_MOVEMENTS: StockMovement[] = [
  { id: 'm1', productId: 'p4', type: 'IN', quantity: 100, reason: 'Purchase Order #o1', date: '2023-10-01', performedBy: 'Will Warehouse' },
  { id: 'm2', productId: 'p1', type: 'OUT', quantity: 50, reason: 'Sales Order #SO-101', date: '2023-10-05', performedBy: 'Will Warehouse' },
  { id: 'm3', productId: 'p2', type: 'ADJUSTMENT', quantity: -5, reason: 'Spoilage during transport', date: '2023-10-02', performedBy: 'Will Warehouse' },
];

export const MOCK_QUALITY_LOGS: QualityLog[] = [
  { id: 'ql1', batchNo: 'B-20231025', productId: 'p1', checkDate: '2023-10-26', inspector: 'Will Warehouse', result: 'PASS', notes: 'Freshness optimal.', parameters: { temperature: 2.1 } },
  { id: 'ql2', batchNo: 'B-20231001', productId: 'p2', checkDate: '2023-10-15', inspector: 'Will Warehouse', result: 'FAIL', notes: 'Discoloration detected.', parameters: { temperature: 8.5 } },
];

export const MOCK_VEHICLES: Vehicle[] = [
  { id: 'v1', plateNumber: 'TRUCK-99', type: 'Refrigerated Truck', driverName: 'John Driver', capacity: '5 Tons', status: 'Available' },
  { id: 'v2', plateNumber: 'VAN-42', type: 'Van', driverName: 'Jane Smith', capacity: '1.5 Tons', status: 'In-Transit' },
  { id: 'v3', plateNumber: 'BIKE-01', type: 'Bike', driverName: 'Mike Runner', capacity: '50 Kg', status: 'Available' },
];

export const MOCK_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'MegaFeed Corp', rating: 4.8, contact: 'sales@megafeed.com', email: 'sales@megafeed.com', address: '12 Industrial Dr' },
  { id: 's2', name: 'PharmaChick', rating: 3.5, contact: 'orders@pharmachick.com', email: 'orders@pharmachick.com', address: '45 Lab Street' },
  { id: 's3', name: 'Local Grain Co', rating: 4.2, contact: 'bob@localgrain.com', email: 'bob@localgrain.com', address: '88 Farm Road' },
];

export const MOCK_CUSTOMERS: Customer[] = [
    { id: 'c1', name: 'KFC Franchise #402', email: 'manager@kfc402.com', address: '88 Fast Food Lane' },
    { id: 'c2', name: 'City Supermarket', email: 'supply@citysuper.com', address: '12 Market St' },
    { id: 'c3', name: 'Joe\'s Diner', email: 'joe@diner.com', address: '44 Main St' },
];

export const MOCK_ORDERS: Order[] = [
  { id: 'o1', type: 'PURCHASE', supplierId: 's1', status: 'Received', date: '2023-10-01', totalCost: 5000, items: [{ productId: 'p4', quantity: 100 }] },
  { id: 'o2', type: 'PURCHASE', supplierId: 's2', status: 'Pending', date: '2023-10-28', totalCost: 1200, items: [{ productId: 'p1', quantity: 50 }] },
  { id: 'o3', type: 'PURCHASE', supplierId: 's3', status: 'Approved', date: '2023-10-30', totalCost: 850, items: [{ productId: 'p3', quantity: 200 }] },
  { id: 'o4', type: 'SALES', customerId: 'c1', status: 'Pending', date: '2023-10-31', totalCost: 2000, items: [{ productId: 'p1', quantity: 200 }] },
];

export const MOCK_SHIPMENTS: Shipment[] = [
  { id: 'sh1', orderId: 'o1', vehicleId: 'v1', route: 'North-East Highway', status: 'Delivered', departureTime: '2023-10-01 08:00', estimatedArrival: '2023-10-01 14:00' },
  { id: 'sh2', orderId: 'o2', vehicleId: 'v2', route: 'City Center', status: 'In-Transit', departureTime: '2023-10-29 09:00', estimatedArrival: '2023-10-29 11:30' },
];
