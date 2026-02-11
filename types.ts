export enum UserRole {
  WAITER = 'WAITER',
  CHEF = 'CHEF',
  MANAGER = 'MANAGER',
}

export enum TableStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
  ATTENTION = 'ATTENTION', // Needs waiter
}

export enum OrderStatus {
  PENDING = 'PENDING', // Sent to kitchen
  PREPARING = 'PREPARING', // Chef acknowledged
  READY = 'READY', // Ready to serve
  SERVED = 'SERVED', // Delivered to table
  PAID = 'PAID',
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: 'FORMULES' | 'PLATS' | 'STARTER' | 'COCKTAIL' | 'BOISSONS' | 'VIN' | 'DESSERT';
  description?: string;
  image?: string;
}

export interface OrderItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  notes?: string; // e.g., "Saignant", "Sans glace"
  status: OrderStatus;
  timestamp: number;
}

export interface Order {
  id: string;
  tableId: number;
  items: OrderItem[];
  status: OrderStatus; // Aggregate status
  createdAt: number;
  serverName: string;
  total: number;
}

export interface Table {
  id: number;
  status: TableStatus;
  seats: number;
  currentOrderId?: string;
}

export interface DashboardStats {
  revenue: number;
  ordersCount: number;
  topItem: string;
  avgTime: number; // in minutes
}