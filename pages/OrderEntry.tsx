import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CURRENCY } from '../constants';
import { MenuItem, OrderItem, OrderStatus } from '../types';
import HapticButton from '../components/ui/HapticButton';
import GlassCard from '../components/ui/GlassCard';
import { getProductMonogram } from '../utils/stockEngine';
import { ChevronLeft, Plus, Minus, Trash2, ShoppingBag, Search, X, Banknote, Smartphone, CreditCard, CheckCircle } from 'lucide-react';

interface OrderEntryProps {
  onBack: () => void;
}

const OrderEntry: React.FC<OrderEntryProps> = ({ onBack }) => {
  const { activeTableId, createOrder, orders, closeOrder, menuItems } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('FORMULES');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'ESPECES' | 'TMONEY' | 'FLOOZ' | 'CARTE'>('ESPECES');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  
  // Check if there's already an active order for this table
  const existingOrder = useMemo(() => {
    return orders.find(o => o.tableId === activeTableId && o.status !== OrderStatus.PAID && o.total > 0);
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

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      if (item.isAvailable === false) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return item.name.toLowerCase().includes(q) || (item.description || '').toLowerCase().includes(q);
      }
      return item.category === selectedCategory;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const cartTotal = cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  const handleSendOrder = () => {
    if (!activeTableId || cart.length === 0) return;
    setIsProcessing(true);
    
    setTimeout(() => {
      createOrder(activeTableId, cart);
      setCart([]);
      setIsProcessing(false);
      setIsCartOpen(false);
      onBack();
    }, 250);
  };

  const handleConfirmPayment = async () => {
    if (!existingOrder) return;
    setIsProcessing(true);
    try {
      await closeOrder(existingOrder.id);
      setShowPaymentModal(false);
      setIsCartOpen(false);
      onBack();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-full w-full bg-charcoal relative overflow-hidden">
      {/* Left Panel: Menu */}
      <div className="flex-1 flex flex-col h-full w-full overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-4 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <HapticButton variant="ghost" size="sm" onClick={onBack} className="shrink-0">
              <ChevronLeft size={18} />
              <span>Retour</span>
            </HapticButton>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold whitespace-nowrap">Table {activeTableId}</h2>
              <span className={`text-xs block truncate ${existingOrder ? 'text-emerald-400 font-medium' : 'text-neutral-400'}`}>
                {existingOrder
                  ? `Commande en cours · ${existingOrder.total.toLocaleString()} ${CURRENCY}`
                  : 'Nouvelle commande'}
              </span>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Rechercher un plat ou boisson..." 
              className="h-9 sm:h-10 w-full rounded-xl bg-charcoal-light border border-white/10 pl-9 pr-8 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-meat"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar shrink-0">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setSearchQuery('');
              }}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap
                ${selectedCategory === cat.id && !searchQuery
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
            {filteredItems.map(item => {
              const imgFailed = failedImages[item.id] || !item.image;
              return (
                <GlassCard key={item.id} hoverEffect onClick={() => addToCart(item)} className="p-0 overflow-hidden group">
                   <div className="relative h-32 w-full overflow-hidden bg-neutral-900">
                     {!imgFailed ? (
                       <img
                         src={item.image}
                         alt={item.name}
                         onError={() => setFailedImages(prev => ({ ...prev, [item.id]: true }))}
                         className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                       />
                     ) : (
                       <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-950">
                         <div className="w-12 h-12 rounded-xl bg-meat/20 border border-meat/30 text-meat font-black text-base flex items-center justify-center">
                           {getProductMonogram(item.name)}
                         </div>
                       </div>
                     )}
                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                     <span className="absolute bottom-2 right-2 font-mono text-white font-bold bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-xs sm:text-sm">
                       {item.price.toLocaleString()} {CURRENCY}
                     </span>
                   </div>
                   <div className="p-3">
                     <h3 className="font-semibold text-sm sm:text-base text-white leading-tight">{item.name}</h3>
                     <p className="text-xs text-neutral-400 mt-1 line-clamp-1">{item.description}</p>
                   </div>
                </GlassCard>
              );
            })}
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
                 <span className="font-bold text-sm">
                   {cartItemsCount > 0 ? `Voir Panier (${cartItemsCount})` : existingOrder ? 'Voir Addition / Encaisser' : 'Voir Panier (0)'}
                 </span>
                 {existingOrder && (
                   <span className="text-[11px] text-white/85">
                     En cours : {existingOrder.total.toLocaleString()} {CURRENCY}
                   </span>
                 )}
               </div>
            </div>
            <span className="text-lg font-bold font-mono">
              {(existingOrder && cartTotal === 0 ? existingOrder.total : cartTotal).toLocaleString()} {CURRENCY}
            </span>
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
             <span>Table {activeTableId} · Panier</span>
           </h3>
           <div className="flex items-center gap-4">
             <span className="text-xs font-mono text-neutral-400">
               {cartItemsCount} article{cartItemsCount > 1 ? 's' : ''}
             </span>
             <button className="md:hidden text-neutral-400 hover:text-white p-2" onClick={() => setIsCartOpen(false)}>
               <X size={24} />
             </button>
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
           {existingOrder && (
             <div className="p-4 rounded-xl bg-white/5 border border-white/10">
               <div className="flex items-center justify-between mb-3">
                 <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Commande en cours</h4>
                 <span className="text-[11px] font-mono text-neutral-400">#{existingOrder.id.slice(-4)}</span>
               </div>
               <div className="space-y-1.5">
                 {existingOrder.items.map((item, idx) => (
                   <div key={idx} className="flex justify-between items-center text-sm text-neutral-200">
                      <span>{item.quantity}x {item.menuItem.name}</span>
                      <span className="text-xs font-mono text-neutral-300">{(item.menuItem.price * item.quantity).toLocaleString()} {CURRENCY}</span>
                   </div>
                 ))}
               </div>
               <div className="mt-3 pt-2.5 border-t border-white/10 flex justify-between items-center">
                  <span className="text-xs font-bold text-neutral-300 uppercase">Sous-total envoyé</span>
                  <span className="font-bold font-mono text-white">{existingOrder.total.toLocaleString()} {CURRENCY}</span>
               </div>
             </div>
           )}

           {cart.length === 0 && !existingOrder && (
             <div className="flex flex-col items-center justify-center h-40 text-neutral-500">
               <p className="text-sm">Aucun article sélectionné</p>
               <p className="text-xs text-neutral-600 mt-1">Appuyez sur un plat ou une boisson pour l'ajouter</p>
             </div>
           )}

           {cart.length > 0 && (
             <div className="space-y-3">
               {existingOrder && (
                 <h4 className="text-xs font-bold text-meat uppercase tracking-wider">Nouveaux articles à ajouter</h4>
               )}
               {cart.map(item => (
                 <div key={item.id} className="flex items-center gap-3 animate-fade-in bg-white/5 p-2.5 rounded-xl border border-white/5">
                   <div className="flex flex-col items-center bg-charcoal-dark rounded-lg p-1">
                     <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-white text-neutral-400"><Plus size={14} /></button>
                     <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                     <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-white text-neutral-400"><Minus size={14} /></button>
                   </div>
                   <div className="flex-1 min-w-0">
                     <h4 className="text-sm font-medium truncate">{item.menuItem.name}</h4>
                     <div className="text-xs text-neutral-400 font-mono">{(item.menuItem.price * item.quantity).toLocaleString()} {CURRENCY}</div>
                   </div>
                   <button onClick={() => removeFromCart(item.id)} className="text-neutral-500 hover:text-red-500 p-2">
                     <Trash2 size={16} />
                   </button>
                 </div>
               ))}
             </div>
           )}
        </div>

        <div className="p-4 bg-charcoal-light border-t border-white/5 pb-safe space-y-3">
           {existingOrder && cart.length > 0 ? (
             <div className="space-y-1">
               <div className="flex justify-between items-center text-xs text-neutral-400">
                 <span>Supplément panier</span>
                 <span className="font-mono">+{cartTotal.toLocaleString()} {CURRENCY}</span>
               </div>
               <div className="flex justify-between items-baseline">
                 <span className="text-sm font-semibold text-neutral-300">Nouveau total table</span>
                 <span className="text-2xl font-bold font-mono text-white">
                   {(existingOrder.total + cartTotal).toLocaleString()} <span className="text-xs text-neutral-400">{CURRENCY}</span>
                 </span>
               </div>
             </div>
           ) : existingOrder ? (
             <div className="flex justify-between items-baseline">
               <span className="text-sm font-semibold text-emerald-400">Total à encaisser</span>
               <span className="text-2xl font-bold font-mono text-white">
                 {existingOrder.total.toLocaleString()} <span className="text-xs text-neutral-400">{CURRENCY}</span>
               </span>
             </div>
           ) : (
             <div className="flex justify-between items-baseline">
               <span className="text-sm text-neutral-400">Total commande</span>
               <span className="text-2xl font-bold font-mono text-white">
                 {cartTotal.toLocaleString()} <span className="text-xs text-neutral-400">{CURRENCY}</span>
               </span>
             </div>
           )}
           
           <div className="grid grid-cols-2 gap-3">
              {existingOrder ? (
                <HapticButton
                  variant="success"
                  onClick={() => setShowPaymentModal(true)}
                  className="font-bold shadow-lg shadow-green-900/30 flex items-center justify-center gap-1.5"
                >
                  <Banknote size={18} />
                  <span>Encaisser</span>
                </HapticButton>
              ) : (
                <HapticButton variant="secondary" onClick={() => setCart([])} disabled={cart.length === 0}>
                  Vider
                </HapticButton>
              )}
              
              <HapticButton 
                variant="primary" 
                onClick={handleSendOrder} 
                disabled={cart.length === 0 || isProcessing}
                className="font-bold"
              >
                {isProcessing ? 'Envoi...' : existingOrder ? 'Ajouter' : 'Commander'}
              </HapticButton>
           </div>
        </div>
      </div>

      {/* In-App Payment & Table Release Modal (No window.confirm!) */}
      {showPaymentModal && existingOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Encaisser Table {activeTableId}</h3>
                <p className="text-xs text-neutral-400">Clôture l'addition, libère la table et déduit les boissons du stock</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="text-neutral-400 hover:text-white p-1"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-neutral-400">Montant à encaisser</span>
              <span className="text-2xl font-black font-mono text-emerald-400">
                {existingOrder.total.toLocaleString()} {CURRENCY}
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider block mb-2">
                Mode de règlement
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('ESPECES')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    paymentMethod === 'ESPECES'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  <Banknote size={16} />
                  <span>Espèces (Cash)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('TMONEY')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    paymentMethod === 'TMONEY'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  <Smartphone size={16} />
                  <span>T-Money</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('FLOOZ')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    paymentMethod === 'FLOOZ'
                      ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                      : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  <Smartphone size={16} />
                  <span>Moov Flooz</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CARTE')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    paymentMethod === 'CARTE'
                      ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                      : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  <CreditCard size={16} />
                  <span>Carte / Virement</span>
                </button>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-bold"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmPayment}
                className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-green-900/40 flex items-center justify-center gap-1.5"
              >
                <CheckCircle size={16} />
                <span>{isProcessing ? 'Validation...' : 'Valider & Libérer'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderEntry;