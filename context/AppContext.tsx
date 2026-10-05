import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  UserRole, 
  Table, 
  Order, 
  MenuItem, 
  TableStatus, 
  OrderStatus, 
  OrderItem, 
  Staff, 
  StockMovement, 
  StockProduct, 
  StockEvent 
} from '../types';
import { MOCK_TABLES, MENU_ITEMS } from '../constants';
import { INITIAL_STOCK_PRODUCTS } from '../stockConstants';
import { collection, doc, onSnapshot, setDoc, updateDoc, writeBatch, serverTimestamp, query, where, Timestamp } from 'firebase/firestore';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { db, auth } from '../firebase';

interface AppContextType {
  role: UserRole | null;
  setRole: (role: UserRole | null) => void;
  tables: Table[];
  orders: Order[];
  activeTableId: number | null;
  setActiveTableId: (id: number | null) => void;
  createOrder: (tableId: number, items: OrderItem[]) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderItemStatus: (orderId: string, itemId: string, status: OrderStatus) => void;
  closeOrder: (orderId: string) => void;
  notifications: string[];
  addNotification: (msg: string) => void;
  currentUser: any;
  menuItems: MenuItem[];
  staffList: Staff[];
  stockMovements: StockMovement[];
  recordStockSale: (itemId: string, quantity: number, notes?: string) => Promise<boolean>;
  recordStockPurchase: (data: { itemId?: string; itemName: string; category?: string; quantity: number; unitPrice?: number; totalAmount?: number; notes?: string; }) => Promise<boolean>;
  updateItemStock: (itemId: string, newStock: number, notes?: string) => Promise<boolean>;

  // Lomé Restaurant PRD Stock System
  stockProducts: StockProduct[];
  stockEvents: StockEvent[];
  currentStaffName: string;
  setCurrentStaffName: (name: string) => void;
  recordStockEvent: (eventData: Omit<StockEvent, 'id' | 'timestamp' | 'status'>) => Promise<StockEvent>;
  cancelStockEvent: (eventId: string, reason?: string) => Promise<void>;
  addStockProduct: (product: Omit<StockProduct, 'id'>) => Promise<void>;
  updateStockProduct: (product: StockProduct) => Promise<void>;
  addStaffMember: (staff: Omit<Staff, 'id'>) => Promise<void>;
  toggleStaffActive: (staffId: string) => Promise<void>;
  isOffline: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole | null>(null);
  const [tables, setTables] = useState<Table[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTableId, setActiveTableId] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);

  // PRD Stock States with LocalStorage Cache for 100% Offline Reliability
  const [stockProducts, setStockProducts] = useState<StockProduct[]>(() => {
    try {
      const saved = localStorage.getItem('restaurant_stock_products');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Could not read local stock products", e);
    }
    return INITIAL_STOCK_PRODUCTS;
  });

  const [stockEvents, setStockEvents] = useState<StockEvent[]>(() => {
    try {
      const saved = localStorage.getItem('restaurant_stock_events');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Could not read local stock events", e);
    }
    // Seed an initial opening inventory if completely empty
    return [{
      id: 'init-opening-event',
      type: 'INVENTAIRE_OUVERTURE',
      author: 'Fabrice (Gérant)',
      device: 'Mobile Gérant',
      timestamp: Date.now() - (24 * 3600 * 1000), // yesterday
      status: 'ACTIVE',
      countType: 'OPENING',
      notes: "Inventaire de référence initial",
      lines: INITIAL_STOCK_PRODUCTS.map(p => ({
        productId: p.id,
        productName: p.name,
        location: p.location,
        baseQuantity: p.alertThreshold * 2,
        countedQty: p.alertThreshold * 2,
        expectedQty: p.alertThreshold * 2,
        difference: 0
      }))
    }];
  });

  const [currentStaffName, setCurrentStaffName] = useState<string>(() => {
    return localStorage.getItem('restaurant_current_staff') || 'Koffi';
  });

  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Persist stock data locally on every update
  useEffect(() => {
    try {
      localStorage.setItem('restaurant_stock_products', JSON.stringify(stockProducts));
    } catch (e) {}
  }, [stockProducts]);

  useEffect(() => {
    try {
      localStorage.setItem('restaurant_stock_events', JSON.stringify(stockEvents));
    } catch (e) {}
  }, [stockEvents]);

  useEffect(() => {
    try {
      localStorage.setItem('restaurant_current_staff', currentStaffName);
    } catch (e) {}
  }, [currentStaffName]);

  useEffect(() => {
    // Attempt anonymous sign-in immediately
    signInAnonymously(auth).catch(error => {
      console.error("Anonymous auth failed:", error);
    });

    return onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
  }, []);

  // Listeners for Tables and Orders (only if authenticated)
  useEffect(() => {
    if (!currentUser) return;

    // Listen to menu items
    const unsubMenu = onSnapshot(collection(db, 'menu_items'), (snapshot) => {
      const dbMenu = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem));
      if (dbMenu.length === 0) {
        seedMenu();
      } else {
        setMenuItems(dbMenu);
      }
    });

    // Listen to tables
    const unsubTables = onSnapshot(collection(db, 'tables'), (snapshot) => {
      const dbTables = snapshot.docs.map(doc => ({ id: Number(doc.id), ...doc.data() } as Table));
      
      // Seed tables if empty for demo purposes
      if (dbTables.length === 0) {
         seedTables();
      } else {
         setTables(dbTables.sort((a,b) => a.id - b.id));
      }
    });

    // Listen to active orders
    const today = new Date();
    today.setHours(0,0,0,0);
    const qOrders = query(
      collection(db, 'orders'), 
      where('createdAt', '>=', today)
    );
    const unsubOrders = onSnapshot(qOrders, (snapshot) => {
      const dbOrders = snapshot.docs.map(doc => {
         const data = doc.data();
         return {
           ...data,
           id: doc.id,
           createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : data.createdAt,
           updatedAt: data.updatedAt?.toMillis ? data.updatedAt.toMillis() : data.updatedAt,
         } as Order;
      });
      setOrders(dbOrders);
    });

    // Listen to staff
    const unsubStaff = onSnapshot(collection(db, 'staff'), (snapshot) => {
       const dbStaff = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Staff));
       if (dbStaff.length === 0) {
         seedStaff();
       } else {
         if (!dbStaff.some(s => s.role === UserRole.STOCK)) {
           setDoc(doc(db, 'staff', 'staff-4'), {
             name: 'Équipe Stock',
             pin: '0000',
             role: UserRole.STOCK
           }).catch(console.error);
         }
         setStaffList(dbStaff);
       }
    });

    // Listen to stock movements
    const unsubStock = onSnapshot(collection(db, 'stock_movements'), (snapshot) => {
      const dbMovements = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : (data.createdAt || Date.now())
        } as StockMovement;
      });
      setStockMovements(dbMovements.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });

    return () => {
      unsubMenu();
      unsubTables();
      unsubOrders();
      unsubStaff();
      unsubStock();
    };
  }, [currentUser]);

  const seedTables = async () => {
    const batch = writeBatch(db);
    MOCK_TABLES.forEach(t => {
       const ref = doc(db, 'tables', String(t.id));
       batch.set(ref, t);
    });
    try {
      await batch.commit();
    } catch(e) {
      console.error("Setup Tables failed", e);
    }
  };

  const seedStaff = async () => {
    const batch = writeBatch(db);
    const initialStaff = [
      { id: "staff-koffi", name: 'Koffi', pin: '1111', role: UserRole.STOCK, active: true },
      { id: "staff-afi", name: 'Afi', pin: '2222', role: UserRole.STOCK, active: true },
      { id: "staff-fabrice", name: 'Fabrice', pin: '9999', role: UserRole.MANAGER, active: true },
      { id: "staff-1", name: 'Serveuse', pin: '1234', role: UserRole.WAITER, active: true },
      { id: "staff-2", name: 'Chef(fe)', pin: '5555', role: UserRole.CHEF, active: true },
      { id: "staff-4", name: 'Équipe Stock', pin: '0000', role: UserRole.STOCK, active: true }
    ];
    initialStaff.forEach(s => {
       const ref = doc(db, 'staff', s.id);
       batch.set(ref, s);
    });
    try {
      await batch.commit();
    } catch(e) {
      console.error("Setup Staff failed", e);
    }
  };

  const seedMenu = async () => {
    const batch = writeBatch(db);
    MENU_ITEMS.forEach(m => {
       const ref = doc(db, 'menu_items', m.id);
       batch.set(ref, {
         name: m.name,
         price: m.price,
         category: m.category,
         description: m.description || "",
         image: m.image || "",
         isAvailable: true,
         stockCount: 100
       });
    });
    try {
      await batch.commit();
    } catch(e) {
      console.error("Setup Menu failed", e);
    }
  };

  const addNotification = useCallback((msg: string) => {
    setNotifications(prev => [...prev, msg]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n !== msg));
    }, 3000);
  }, []);

  const createOrder = async (tableId: number, items: OrderItem[]) => {
    const orderId = String(Date.now());
    const total = items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    
    const newOrder = {
      tableId,
      items,
      status: OrderStatus.PENDING,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      serverName: currentUser?.email || 'Server',
      total
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), newOrder);
    batch.update(doc(db, 'tables', String(tableId)), { 
      status: TableStatus.OCCUPIED, 
      currentOrderId: orderId 
    });

    try {
       await batch.commit();
       addNotification(`Commande envoyée - Table ${tableId}`);
    } catch (e) {
       console.error(e);
       addNotification(`Erreur d'envoi.`);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { 
        status,
        updatedAt: serverTimestamp() 
      });
    } catch (e) {
      console.error(e);
    }
  };

  const updateOrderItemStatus = async (orderId: string, itemId: string, status: OrderStatus) => {
     const order = orders.find(o => o.id === orderId);
     if (!order) return;

     const updatedItems = order.items.map(item => 
       item.id === itemId ? { ...item, status } : item
     );
     
     const allReady = updatedItems.every(i => i.status === OrderStatus.READY || i.status === OrderStatus.SERVED);
     const newOrderStatus = allReady ? OrderStatus.READY : order.status;

     try {
       // Workaround: We must push the whole items array
       await updateDoc(doc(db, 'orders', orderId), {
         items: updatedItems,
         status: newOrderStatus,
         updatedAt: serverTimestamp()
       });
     } catch (e) {
       console.error("Failed to update item", e);
     }
  };

  const closeOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderId), {
      status: OrderStatus.PAID,
      updatedAt: serverTimestamp()
    });
    batch.update(doc(db, 'tables', String(order.tableId)), {
      status: TableStatus.AVAILABLE,
      currentOrderId: "" // cannot be undefined based on blueprint
    });

    try {
      await batch.commit();
      addNotification(`Table ${order.tableId} encaissée.`);
    } catch (e) {
      console.error(e);
    }
  };

  const recordStockSale = async (itemId: string, quantity: number, notes?: string): Promise<boolean> => {
    const item = menuItems.find(m => m.id === itemId);
    if (!item) return false;

    const movementId = `sale-${Date.now()}`;
    const batch = writeBatch(db);
    
    // Create stock movement record
    batch.set(doc(db, 'stock_movements', movementId), {
      type: 'SALE',
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      quantity: Number(quantity),
      unitPrice: Number(item.price || 0),
      totalAmount: Number(item.price || 0) * Number(quantity),
      notes: notes || 'Vente directe enregistrée',
      recordedBy: currentUser?.email || 'Équipe',
      createdAt: serverTimestamp()
    });

    // Update item stock count in menu_items
    const currentStock = typeof item.stockCount === 'number' ? item.stockCount : 100;
    batch.update(doc(db, 'menu_items', item.id), {
      stockCount: Math.max(0, currentStock - Number(quantity))
    });

    try {
      await batch.commit();
      addNotification(`Vente enregistrée: ${quantity}x ${item.name}`);
      return true;
    } catch (e) {
      console.error("Failed to record stock sale", e);
      addNotification(`Erreur lors de l'enregistrement de la vente.`);
      return false;
    }
  };

  const recordStockPurchase = async (data: {
    itemId?: string;
    itemName: string;
    category?: string;
    quantity: number;
    unitPrice?: number;
    totalAmount?: number;
    notes?: string;
  }): Promise<boolean> => {
    const movementId = `purch-${Date.now()}`;
    const batch = writeBatch(db);
    const qty = Number(data.quantity);
    const unitP = Number(data.unitPrice || 0);
    const totAmount = Number(data.totalAmount || (unitP ? unitP * qty : 0));

    batch.set(doc(db, 'stock_movements', movementId), {
      type: 'PURCHASE',
      itemId: data.itemId || '',
      itemName: data.itemName,
      category: data.category || 'Approvisionnement',
      quantity: qty,
      unitPrice: unitP,
      totalAmount: totAmount,
      notes: data.notes || 'Achat / Approvisionnement',
      recordedBy: currentUser?.email || 'Équipe',
      createdAt: serverTimestamp()
    });

    if (data.itemId) {
      const existingItem = menuItems.find(m => m.id === data.itemId);
      if (existingItem) {
        const currentStock = typeof existingItem.stockCount === 'number' ? existingItem.stockCount : 0;
        batch.update(doc(db, 'menu_items', data.itemId), {
          stockCount: currentStock + qty
        });
      }
    }

    try {
      await batch.commit();
      addNotification(`Achat enregistré: +${qty} ${data.itemName}`);
      return true;
    } catch (e) {
      console.error("Failed to record stock purchase", e);
      addNotification(`Erreur lors de l'enregistrement de l'achat.`);
      return false;
    }
  };

  const updateItemStock = async (itemId: string, newStock: number, notes?: string): Promise<boolean> => {
    const item = menuItems.find(m => m.id === itemId);
    if (!item) return false;

    const movementId = `adj-${Date.now()}`;
    const batch = writeBatch(db);
    const prevStock = typeof item.stockCount === 'number' ? item.stockCount : 0;
    const diff = Number(newStock) - prevStock;

    batch.set(doc(db, 'stock_movements', movementId), {
      type: 'ADJUSTMENT',
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      quantity: diff,
      unitPrice: Number(item.price || 0),
      totalAmount: 0,
      notes: notes || `Inventaire physique: ${prevStock} -> ${newStock}`,
      recordedBy: currentUser?.email || 'Équipe',
      createdAt: serverTimestamp()
    });

    batch.update(doc(db, 'menu_items', item.id), {
      stockCount: Math.max(0, Number(newStock))
    });

    try {
      await batch.commit();
      addNotification(`Stock ajusté: ${item.name} (${newStock})`);
      return true;
    } catch (e) {
      console.error("Failed to update stock", e);
      addNotification(`Erreur lors de l'ajustement du stock.`);
      return false;
    }
  };

  // --- Lomé Restaurant PRD Stock Operations ---

  const recordStockEvent = async (eventData: Omit<StockEvent, 'id' | 'timestamp' | 'status'>): Promise<StockEvent> => {
    const newEvent: StockEvent = {
      ...eventData,
      id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      status: 'ACTIVE'
    };

    // 1. Immediately update local state
    setStockEvents(prev => [newEvent, ...prev]);

    // 2. Try pushing to Firestore (non-blocking for offline)
    try {
      await setDoc(doc(db, 'stock_events', newEvent.id), newEvent);
    } catch (err) {
      console.warn("Firestore sync deferred (offline):", err);
    }

    addNotification(`Action enregistrée : ${newEvent.type.replace('_', ' ')} (${newEvent.lines.length} produit(s))`);
    return newEvent;
  };

  const cancelStockEvent = async (eventId: string, reason?: string): Promise<void> => {
    const target = stockEvents.find(e => e.id === eventId);
    if (!target) return;

    const updatedEvents = stockEvents.map(e => {
      if (e.id === eventId) {
        return {
          ...e,
          status: 'CANCELLED' as const,
          cancelledAt: Date.now(),
          cancelledBy: currentStaffName,
          cancelReason: reason || 'Annulation manuelle'
        };
      }
      return e;
    });

    setStockEvents(updatedEvents);

    // Try updating Firestore
    try {
      await updateDoc(doc(db, 'stock_events', eventId), {
        status: 'CANCELLED',
        cancelledAt: Date.now(),
        cancelledBy: currentStaffName,
        cancelReason: reason || 'Annulation manuelle'
      });
    } catch (err) {
      console.warn("Firestore cancel deferred (offline):", err);
    }

    addNotification(`Saisie de stock annulée.`);
  };

  const addStockProduct = async (productData: Omit<StockProduct, 'id'>): Promise<void> => {
    const newProduct: StockProduct = {
      ...productData,
      id: `prod-${Date.now()}`
    };

    setStockProducts(prev => [...prev, newProduct]);

    try {
      await setDoc(doc(db, 'stock_products', newProduct.id), newProduct);
    } catch (err) {
      console.warn("Product sync deferred:", err);
    }

    addNotification(`Produit ajouté au catalogue: ${newProduct.name}`);
  };

  const updateStockProduct = async (product: StockProduct): Promise<void> => {
    setStockProducts(prev => prev.map(p => p.id === product.id ? product : p));

    try {
      await setDoc(doc(db, 'stock_products', product.id), product);
    } catch (err) {
      console.warn("Product update deferred:", err);
    }

    addNotification(`Produit mis à jour: ${product.name}`);
  };

  const addStaffMember = async (staffData: Omit<Staff, 'id'>): Promise<void> => {
    const newStaff: Staff = {
      ...staffData,
      id: `staff-${Date.now()}`,
      active: true
    };

    setStaffList(prev => [...prev, newStaff]);

    try {
      await setDoc(doc(db, 'staff', newStaff.id), newStaff);
    } catch (err) {
      console.warn("Staff sync deferred:", err);
    }

    addNotification(`Employé ajouté: ${newStaff.name}`);
  };

  const toggleStaffActive = async (staffId: string): Promise<void> => {
    const updated = staffList.map(s => {
      if (s.id === staffId) {
        return { ...s, active: s.active === false ? true : false };
      }
      return s;
    });

    setStaffList(updated);

    try {
      const target = updated.find(s => s.id === staffId);
      if (target) {
        await updateDoc(doc(db, 'staff', staffId), { active: target.active });
      }
    } catch (err) {
      console.warn("Staff toggle deferred:", err);
    }

    addNotification(`Statut de l'employé modifié.`);
  };

  return (
    <AppContext.Provider value={{
      role, setRole, tables, orders, activeTableId, setActiveTableId,
      createOrder, updateOrderStatus, updateOrderItemStatus, closeOrder,
      notifications, addNotification, currentUser, menuItems, staffList,
      stockMovements, recordStockSale, recordStockPurchase, updateItemStock,
      stockProducts, stockEvents, currentStaffName, setCurrentStaffName,
      recordStockEvent, cancelStockEvent, addStockProduct, updateStockProduct,
      addStaffMember, toggleStaffActive, isOffline
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
