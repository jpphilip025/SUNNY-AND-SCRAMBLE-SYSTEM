
export type Role = 'admin' | 'supplier' | 'warehouse' | 'logistics' | 'driver' | null;

export interface Notification {
  message: string;
  type: 'success' | 'error';
}

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  username: string;
  password?: string;
  warehouseId?: string; // Links user (driver/staff) to a specific warehouse context
}

export interface CompanyConfig {
  name: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  address: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: 'Meat' | 'Egg' | 'Feed' | 'Medicine';
  unit: string;
}

export interface InventoryItem {
  id: string;
  productId: string;
  batchNo: string;
  quantity: number;
  location: string;
  expiryDate: string;
  status: 'Good' | 'Quarantine' | 'Expired';
  inDate: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: 'IN' | 'OUT' | 'TRANSFER' | 'ADJUSTMENT';
  quantity: number;
  reason: string;
  date: string;
  referenceId?: string;
  performedBy: string;
}

export interface QualityLog {
  id: string;
  batchNo: string;
  productId: string;
  checkDate: string;
  inspector: string;
  result: 'PASS' | 'FAIL' | 'WARNING';
  notes: string;
  parameters: {
    temperature?: number;
    brokenCount?: number;
    weightAvg?: number;
  };
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  address: string;
}

export interface Order {
  id: string;
  type: 'PURCHASE' | 'SALES';
  supplierId?: string; // Required if type is PURCHASE
  customerId?: string; // Required if type is SALES
  status: 'Pending' | 'Approved' | 'Rejected' | 'Shipped' | 'Delivered' | 'Received' | 'Cancelled';
  date: string;
  items: { productId: string; quantity: number }[];
  totalCost: number;
}

export interface Shipment {
  id: string;
  orderId: string;
  vehicleId: string;
  route: string;
  status: 'Loading' | 'In-Transit' | 'Delivered';
  departureTime: string;
  estimatedArrival: string;
  proofOfDelivery?: string; // URL or Base64 string of the uploaded image
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  type: 'Refrigerated Truck' | 'Van' | 'Bike';
  driverName: string; // Linked to User.name or ID
  capacity: string;
  status: 'Available' | 'In-Transit' | 'Maintenance';
}

export interface Supplier {
  id: string;
  name: string;
  rating: number;
  contact: string;
  email: string;
  address: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
}
