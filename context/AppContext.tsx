import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserRole, Table, Order, MenuItem, TableStatus, OrderStatus, OrderItem } from '../types';
import { MOCK_TABLES } from '../constants';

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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole | null>(null);
  const [tables, setTables] = useState<Table[]>(() => {
    // Initial tables setup, can be loaded from local storage in a real app
    // Casting string status from local storage would be needed, but we use mock for now
    return MOCK_TABLES as Table[]; 
  });
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTableId, setActiveTableId] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<string[]>([]);

  // Simulate persistent storage
  useEffect(() => {
    const storedOrders = localStorage.getItem('meatin_orders');
    if (storedOrders) {
      try {
        setOrders(JSON.parse(storedOrders));
      } catch (e) {
        console.error("Failed to parse orders", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('meatin_orders', JSON.stringify(orders));
  }, [orders]);

  const addNotification = useCallback((msg: string) => {
    setNotifications(prev => [...prev, msg]);
    // Auto dismiss
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n !== msg));
    }, 3000);
  }, []);

  const createOrder = (tableId: number, items: OrderItem[]) => {
    const newOrder: Order = {
      id: Date.now().toString(),
      tableId,
      items,
      status: OrderStatus.PENDING,
      createdAt: Date.now(),
      serverName: 'Abdoul', // Mocked current user
      total: items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0),
    };

    setOrders(prev => [...prev, newOrder]);
    
    // Update table status
    setTables(prev => prev.map(t => 
      t.id === tableId ? { ...t, status: TableStatus.OCCUPIED, currentOrderId: newOrder.id } : t
    ));

    addNotification(`Order sent for Table ${tableId}`);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    
    // If order is served or paid, update table status logic if needed
    // For simplicity, we keep table occupied until "Close/Pay"
  };

  const updateOrderItemStatus = (orderId: string, itemId: string, status: OrderStatus) => {
     setOrders(prev => prev.map(order => {
       if (order.id !== orderId) return order;
       const updatedItems = order.items.map(item => 
         item.id === itemId ? { ...item, status } : item
       );
       
       // Check if all items are ready to auto-update order status
       const allReady = updatedItems.every(i => i.status === OrderStatus.READY || i.status === OrderStatus.SERVED);
       const newOrderStatus = allReady ? OrderStatus.READY : order.status;

       return { ...order, items: updatedItems, status: newOrderStatus };
     }));
  };

  const closeOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      updateOrderStatus(orderId, OrderStatus.PAID);
      setTables(prev => prev.map(t => 
        t.id === order.tableId ? { ...t, status: TableStatus.AVAILABLE, currentOrderId: undefined } : t
      ));
      addNotification(`Table ${order.tableId} closed & paid`);
    }
  };

  return (
    <AppContext.Provider value={{
      role,
      setRole,
      tables,
      orders,
      activeTableId,
      setActiveTableId,
      createOrder,
      updateOrderStatus,
      updateOrderItemStatus,
      closeOrder,
      notifications,
      addNotification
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