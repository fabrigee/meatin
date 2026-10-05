import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CURRENCY } from '../constants';
import { MenuItem, OrderItem, OrderStatus } from '../types';
import HapticButton from '../components/ui/HapticButton';
import GlassCard from '../components/ui/GlassCard';
import { ChevronLeft, Plus, Minus, Trash2, ShoppingBag, Search, X } from 'lucide-react';

interface OrderEntryProps {
  onBack: () => void;
}

const OrderEntry: React.FC<OrderEntryProps> = ({ onBack }) => {
  const { activeTableId, createOrder, orders, closeOrder, menuItems } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('FORMULES');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Check if there's already an active order for this table
  const existingOrder = useMemo(() => {
    return orders.find(o => o.tableId === activeTableId && o.status !== OrderStatus.PAID);
  }, [orders, activeTableId]);

  const addToCart = (item: MenuItem) => {
    if (navigator.vibrate) navigator.vibrate(20);
    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) {
        return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { 
        id: Math.random().toString(36).substr(2, 9), 
        menuItem: item, 
        quantity: 1, 
        status: OrderStatus.PENDING, 
        timestamp: Date.now() 
      }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === itemId) {
        const newQty = i.quantity + delta;
        return newQty > 0 ? { ...i, quantity: newQty } : i;
      }
      return i;
    }));
  };

  const categories = [
    { id: 'FORMULES', label: 'Formules' },
    { id: 'PLATS', label: 'Plats' },
    { id: 'COCKTAIL', label: 'Cocktails' },
    { id: 'BOISSONS', label: 'Boissons' },
    { id: 'VIN', label: 'Vins' }
  ];

  const filteredItems = menuItems.filter(item => item.category === selectedCategory && item.isAvailable !== false);

  const cartTotal = cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  
  const handleSendOrder = () => {
    if (!activeTableId || cart.length === 0) return;
    setIsProcessing(true);
    
    // Optimistic UI delay simulation
    setTimeout(() => {
        createOrder(activeTableId, cart);
        setCart([]);
        setIsProcessing(false);
        setIsCartOpen(false);
        onBack();
    }, 400); // 400ms adequate delay feeling
  };

  const handlePayment = () => {
    if (existingOrder) {
        if(confirm(`Clôturer la table ${activeTableId} et encaisser ${existingOrder.total} ${CURRENCY}?`)) {
            closeOrder(existingOrder.id);
            setIsCartOpen(false);
            onBack();
        }
    }
  };

  return (
    <div className="flex h-full w-full bg-charcoal relative overflow-hidden">
      {/* Left Panel: Menu */}
      <div className="flex-1 flex flex-col h-full w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-4 p-4 border-b border-white/5">
          <HapticButton variant="ghost" size="sm" onClick={onBack}>
            <ChevronLeft /> Retour
          </HapticButton>
          <div className="flex-1">
             <h2 className="text-xl font-bold">Table {activeTableId}</h2>
             <span className="text-xs text-neutral-400">Nouvelle commande</span>
          </div>
          <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={18} />
             <input 
               type="text" 
               placeholder="Rechercher..." 
               className="h-10 w-full md:w-64 rounded-xl bg-charcoal-light border border-white/5 pl-10 pr-4 text-sm focus:outline-none focus:border-meat"
             />
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 p-4 overflow-x-auto no-scrollbar shrink-0">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap
                ${selectedCategory === cat.id 
                  ? 'bg-white text-charcoal shadow-lg' 
                  : 'bg-white/5 text-neutral-400 hover:bg-white/10'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto p-4 pt-0">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 pb-32">
            {filteredItems.map(item => (
              <GlassCard key={item.id} hoverEffect onClick={() => addToCart(item)} className="p-0 overflow-hidden group">
                 <div className="relative h-32 w-full overflow-hidden">
                   <img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                   <span className="absolute bottom-2 right-2 font-mono text-white font-bold bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg text-sm">
                     {item.price.toLocaleString()}
                   </span>
                 </div>
                 <div className="p-3">
                   <h3 className="font-semibold text-white leading-tight">{item.name}</h3>
                   <p className="text-xs text-neutral-400 mt-1 line-clamp-1">{item.description}</p>
                 </div>
              </GlassCard>
            ))}
            {filteredItems.length === 0 && (
              <div className="col-span-full py-10 text-center text-neutral-500">
                Aucun article disponible dans cette catégorie.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Floating Cart Summary */}
      <div className="md:hidden absolute bottom-0 left-0 right-0 p-4 z-30 bg-gradient-to-t from-charcoal via-charcoal/90 to-transparent pointer-events-none pb-safe">
        <div className="pointer-events-auto">
          <button 
            className="w-full bg-meat text-white shadow-2xl flex justify-between items-center p-4 rounded-2xl active:scale-95 transition-transform"
            onClick={() => setIsCartOpen(true)}
          >
            <div className="flex items-center gap-3">
               <div className="bg-black/20 p-2 rounded-lg">
                 <ShoppingBag size={20} />
               </div>
               <div className="flex flex-col items-start leading-tight">
                 <span className="font-bold text-sm">Voir Panier ({cart.length})</span>
                 {existingOrder && <span className="text-[10px] text-white/80">En cours: {existingOrder.total.toLocaleString()} {CURRENCY}</span>}
               </div>
            </div>
            <span className="text-lg font-bold">{cartTotal.toLocaleString()} {CURRENCY}</span>
          </button>
        </div>
      </div>

      {/* Right Panel: Cart / Current Order */}
      <div className={`
        absolute inset-0 z-40 bg-charcoal flex flex-col shadow-2xl transition-transform duration-300
        md:static md:w-96 md:bg-charcoal-light md:border-l md:border-white/5 md:translate-y-0 md:z-10
        ${isCartOpen ? 'translate-y-0' : 'translate-y-full'}
      `}>
        <div className="p-4 border-b border-white/5 flex items-center justify-between shrink-0 pt-safe">
           <h3 className="font-bold text-lg flex items-center gap-2">
             <ShoppingBag size={20} className="text-meat" />
             Panier
           </h3>
           <div className="flex items-center gap-4">
             <span className="text-sm font-mono text-neutral-400">{cart.length} items</span>
             <button className="md:hidden text-neutral-400 hover:text-white p-2" onClick={() => setIsCartOpen(false)}>
               <X size={24} />
             </button>
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
           {existingOrder && (
             <div className="mb-6 p-4 rounded-xl bg-white/5 border border-dashed border-white/10">
               <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">Déjà envoyé</h4>
               {existingOrder.items.map((item, idx) => (
                 <div key={idx} className="flex justify-between items-center py-1 opacity-60">
                    <span className="text-sm">x{item.quantity} {item.menuItem.name}</span>
                    <span className="text-xs font-mono">{(item.menuItem.price * item.quantity).toLocaleString()}</span>
                 </div>
               ))}
               <div className="mt-2 pt-2 border-t border-white/5 flex justify-between">
                  <span className="font-bold text-meat">Total En Cours</span>
                  <span className="font-bold">{existingOrder.total.toLocaleString()}</span>
               </div>
             </div>
           )}

           {cart.length === 0 && !existingOrder && (
             <div className="flex flex-col items-center justify-center h-40 text-neutral-500">
               <p>Panier vide</p>
             </div>
           )}

           {cart.map(item => (
             <div key={item.id} className="flex items-center gap-3 animate-fade-in">
               <div className="flex flex-col items-center bg-charcoal-dark rounded-lg p-1">
                 <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-white text-neutral-400"><Plus size={14} /></button>
                 <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                 <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-white text-neutral-400"><Minus size={14} /></button>
               </div>
               <div className="flex-1">
                 <h4 className="text-sm font-medium">{item.menuItem.name}</h4>
                 <div className="text-xs text-neutral-400">{(item.menuItem.price * item.quantity).toLocaleString()} {CURRENCY}</div>
               </div>
               <button onClick={() => removeFromCart(item.id)} className="text-neutral-600 hover:text-red-500 p-2">
                 <Trash2 size={16} />
               </button>
             </div>
           ))}
        </div>

        <div className="p-4 bg-charcoal-light border-t border-white/5 pb-safe">
           <div className="flex justify-between items-end mb-4">
             <span className="text-sm text-neutral-400">Nouveau Total</span>
             <span className="text-2xl font-bold text-white">{cartTotal.toLocaleString()} <span className="text-sm text-neutral-500">{CURRENCY}</span></span>
           </div>
           
           <div className="grid grid-cols-2 gap-3">
              {existingOrder ? (
                <HapticButton variant="secondary" onClick={handlePayment}>
                  Encaisser
                </HapticButton>
              ) : (
                <HapticButton variant="secondary" onClick={() => setCart([])} disabled={cart.length === 0}>
                  Annuler
                </HapticButton>
              )}
              
              <HapticButton 
                variant="primary" 
                onClick={handleSendOrder} 
                disabled={cart.length === 0 || isProcessing}
              >
                {isProcessing ? 'Envoi...' : existingOrder ? 'Ajouter' : 'Commander'}
              </HapticButton>
           </div>
        </div>
      </div>
    </div>
  );
};

export default OrderEntry;