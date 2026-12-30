import React from 'react';
import { useApp } from '../context/AppContext';
import { OrderStatus } from '../types';
import HapticButton from '../components/ui/HapticButton';
import { Clock, CheckCircle, Flame } from 'lucide-react';

const KitchenDisplay: React.FC = () => {
  const { orders, updateOrderItemStatus, updateOrderStatus } = useApp();

  // Filter active orders for kitchen
  const activeOrders = orders.filter(o => 
    o.status !== OrderStatus.PAID && 
    o.status !== OrderStatus.SERVED &&
    o.items.some(i => i.status !== OrderStatus.SERVED)
  );

  const getElapsedTime = (timestamp: number) => {
    const minutes = Math.floor((Date.now() - timestamp) / 60000);
    return minutes;
  };

  return (
    <div className="p-4 h-full bg-black overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
          <Flame className="text-meat" />
          Écran Cuisine (KDS)
        </h2>
        <div className="flex gap-4">
           <div className="bg-neutral-800 px-4 py-2 rounded-lg border border-neutral-700 text-right">
             <span className="text-neutral-400 text-xs uppercase font-semibold">Commandes</span>
             <div className="text-xl font-bold font-mono">{activeOrders.length}</div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {activeOrders.map(order => {
          const mins = getElapsedTime(order.createdAt);
          const urgencyColor = mins > 20 ? 'border-red-600 bg-red-900/10' : mins > 10 ? 'border-amber-600 bg-amber-900/10' : 'border-neutral-700 bg-neutral-900/50';
          
          return (
            <div key={order.id} className={`flex flex-col rounded-xl border-2 overflow-hidden ${urgencyColor} h-full min-h-[300px]`}>
              {/* Ticket Header */}
              <div className={`p-3 flex justify-between items-center ${mins > 20 ? 'bg-red-900/50' : 'bg-neutral-800'}`}>
                <div>
                  <h3 className="text-xl sm:text-2xl font-black whitespace-nowrap">Table {order.tableId}</h3>
                  <span className="text-xs text-neutral-400">#{order.id.slice(-4)} · {order.serverName === 'Server' ? 'Serveuse' : order.serverName}</span>
                </div>
                <div className="text-right">
                  <div className={`flex items-center gap-1 font-mono font-bold text-lg ${mins > 15 ? 'text-red-400 animate-pulse' : 'text-neutral-300'}`}>
                    <Clock size={16} /> {mins} min
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="flex-1 p-2 space-y-2 overflow-y-auto bg-black/20">
                {order.items.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => updateOrderItemStatus(order.id, item.id, item.status === OrderStatus.READY ? OrderStatus.PENDING : OrderStatus.READY)}
                    className={`
                      cursor-pointer p-3 rounded-lg border transition-all flex justify-between items-center
                      ${item.status === OrderStatus.READY 
                        ? 'bg-green-900/20 border-green-800 text-green-500 opacity-50 line-through' 
                        : 'bg-neutral-800 border-neutral-700 hover:bg-neutral-700'}
                    `}
                  >
                    <div className="flex gap-3 items-center">
                       <span className="text-xl font-bold bg-neutral-900 px-2 py-1 rounded text-white">{item.quantity}</span>
                       <div>
                         <span className="block text-lg font-medium text-white">{item.menuItem.name}</span>
                         {item.notes && <span className="text-sm text-amber-400 italic">{item.notes}</span>}
                       </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Footer */}
              <div className="p-2 bg-neutral-900 border-t border-white/5">
                <HapticButton 
                  size="lg" 
                  variant="success" 
                  className="w-full text-sm font-bold uppercase tracking-wider"
                  onClick={() => updateOrderStatus(order.id, OrderStatus.READY)}
                  disabled={order.status === OrderStatus.READY}
                >
                  {order.status === OrderStatus.READY ? 'Prêt à servir' : 'Tout marquer prêt'}
                </HapticButton>
              </div>
            </div>
          );
        })}
      </div>
      
      {activeOrders.length === 0 && (
         <div className="flex h-[60vh] flex-col items-center justify-center text-neutral-500">
            <CheckCircle size={64} className="mb-4 opacity-20" />
            <h3 className="text-xl font-medium text-neutral-300">Aucune commande en attente</h3>
            <p className="text-sm mt-1">Toutes les commandes de la salle ont été préparées</p>
         </div>
      )}
    </div>
  );
};

export default KitchenDisplay;