export enum UserRole {
  WAITER = 'WAITER',
  CHEF = 'CHEF',
  MANAGER = 'MANAGER',
  STOCK = 'STOCK',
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

export interface Staff {
  id: string;
  name: string;
  pin: string;
  role: UserRole;
  active?: boolean;
}

export type StockLocation = 'Bar' | 'Cuisine / Frais' | 'Congélateur' | 'Réserve sèche';

export interface PackageUnit {
  name: string; // e.g. "Casier (12)", "Sac (40)", "Carton (24)"
  factor: number; // e.g. 12, 40, 24
}

export interface StockProduct {
  id: string;
  name: string;
  location: StockLocation;
  baseUnit: string; // "bouteille", "bol", "pièce", "tas", "portion", "kg", "canette"
  packageUnit?: PackageUnit;
  isKeyProduct: boolean; // 10 à 15 produits clés pour le comptage quotidien à l'aveugle (< 3 min)
  alertThreshold: number; // seuil bas
  aliases: string[]; // alias manuscrits sur les tickets: e.g. ["BB", "Flg", "Castel"]
  price: number; // FCFA
  active: boolean;
}

export type StockEventType = 
  | 'INVENTAIRE_OUVERTURE'
  | 'ARRIVAGE'
  | 'COMPTAGE'
  | 'VENTES_BAR'
  | 'CORRECTION';

export interface StockEventLine {
  productId: string;
  productName: string;
  location: StockLocation;
  baseQuantity: number; // en unité de base
  packageCount?: number; // e.g. 2 casiers
  countedQty?: number; // pour comptage aveugle
  expectedQty?: number; // stock théorique attendu au moment du comptage
  difference?: number; // expectedQty - countedQty
}

export interface StockEvent {
  id: string; // UUID
  type: StockEventType;
  author: string; // Prénom de l'employé ou gérant
  device: string; // e.g. "Téléphone de service", "Mobile Gérant"
  timestamp: number; // Date.now()
  status: 'ACTIVE' | 'CANCELLED';
  cancelledAt?: number;
  cancelledBy?: string;
  cancelReason?: string;
  targetEventId?: string; // Si type === 'CORRECTION'
  lines: StockEventLine[];
  totalAmountFCFA?: number; // Optionnel lors de l'arrivage
  countType?: 'DAILY' | 'WEEKLY' | 'OPENING'; // Type de comptage
  serviceDate?: string; // Date du service pour les ventes bar
  ticketPhotos?: string[]; // URLs ou base64 des photos des tickets
  durationSeconds?: number; // Durée du comptage (mesure critère < 3 min)
  notes?: string;
}

export interface ProductStockSummary {
  product: StockProduct;
  lastCountQty: number;
  lastCountDate?: number;
  lastCountAuthor?: string;
  arrivalsSince: number;
  salesSince: number;
  currentStock: number; // calculated stock = lastCount + arrivals - sales
  isLowStock: boolean;
  isOutOfStock: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: 'FORMULES' | 'PLATS' | 'STARTER' | 'COCKTAIL' | 'BOISSONS' | 'VIN' | 'DESSERT';
  description?: string;
  image?: string;
  isAvailable?: boolean;
  stockCount?: number;
  type?: 'ITEM' | 'FORMULE';
  options?: string[];
  formuleItems?: string[];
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
  createdAt: any; // Firebase Timestamp or null during optimistic update
  updatedAt: any;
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

export interface StockMovement {
  id: string;
  type: 'SALE' | 'PURCHASE' | 'ADJUSTMENT';
  itemId?: string;
  itemName: string;
  category?: string;
  quantity: number;
  unitPrice?: number;
  totalAmount?: number;
  notes?: string;
  recordedBy?: string;
  createdAt: any;
}