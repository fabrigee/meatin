import React from 'react';
import { useApp } from '../context/AppContext';
import { TableStatus } from '../types';
import GlassCard from '../components/ui/GlassCard';
import { Users } from 'lucide-react';

interface FloorPlanProps {
  onTableSelect: (tableId: number) => void;
}

const FloorPlan: React.FC<FloorPlanProps> = ({ onTableSelect }) => {
  const { tables, orders } = useApp();

  const getActiveOrder = (tableId: number) => {
    return orders.find(o => o.tableId === tableId && o.status !== 'PAID' && o.total > 0);
  };

  const getEffectiveStatus = (table: { id: number; status: TableStatus }) => {
    const activeOrder = getActiveOrder(table.id);
    if (!activeOrder) return TableStatus.AVAILABLE;
    return table.status === TableStatus.AVAILABLE ? TableStatus.OCCUPIED : table.status;
  };

  const getTableColor = (status: TableStatus) => {
    switch (status) {
      case TableStatus.AVAILABLE: return 'border-white/10 bg-white/5 text-neutral-300';
      case TableStatus.OCCUPIED: return 'border-meat-dark/50 bg-meat/10 text-meat-light';
      case TableStatus.ATTENTION: return 'border-amber-900/50 bg-amber-900/10 text-amber-500';
      default: return 'border-neutral-800 bg-neutral-900 text-neutral-500';
    }
  };

  const getOrderTotal = (tableId: number) => {
    const order = getActiveOrder(tableId);
    return order ? `${order.total.toLocaleString()} FCFA` : 'Libre';
  };

  const getOrderTime = (tableId: number) => {
     const order = getActiveOrder(tableId);
     if (!order || !order.createdAt) return '';
     const minutes = Math.max(0, Math.floor((Date.now() - order.createdAt) / 60000));
     return `Ouverte il y a ${minutes} min`;
  };

  return (
    <div className="p-4 sm:p-6 h-full flex flex-col overflow-y-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6 pb-3 border-b border-white/5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Salle Principale</h2>
          <p className="text-xs text-neutral-400 mt-0.5">Sélectionnez une table pour prendre ou encaisser une commande</p>
        </div>
        <div className="flex items-center gap-5 text-xs sm:text-sm bg-white/5 px-3.5 py-2 rounded-xl border border-white/5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-500"></span>
            <span className="text-neutral-300 font-medium">Libre</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-meat"></span>
            <span className="text-neutral-300 font-medium">Occupée</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[160px] pb-6">
        {tables.map(table => {
          const effectiveStatus = getEffectiveStatus(table);
          return (
            <GlassCard
              key={table.id}
              onClick={() => onTableSelect(table.id)}
              hoverEffect
              className={`flex flex-col justify-between p-4 border-2 ${getTableColor(effectiveStatus)}`}
            >
              <div className="flex justify-between items-start gap-2">
                <span className="text-lg sm:text-xl font-bold opacity-90 whitespace-nowrap">Table {table.id}</span>
                <div className="flex items-center gap-1 text-xs opacity-70 shrink-0">
                  <Users size={14} />
                  <span>{table.seats} pl.</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                 {effectiveStatus !== TableStatus.AVAILABLE ? (
                   <>
                     <span className="text-xs font-mono opacity-75">{getOrderTime(table.id)}</span>
                     <span className="text-base sm:text-lg font-bold text-white">{getOrderTotal(table.id)}</span>
                   </>
                 ) : (
                   <>
                     <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400/90">Libre</span>
                     <span className="text-xs opacity-50">Appuyer pour ouvrir</span>
                   </>
                 )}
              </div>
              
              {/* Status indicator line */}
              <div className={`h-1 w-full rounded-full ${
                  effectiveStatus === TableStatus.AVAILABLE ? 'bg-neutral-700' :
                  effectiveStatus === TableStatus.OCCUPIED ? 'bg-meat' : 'bg-amber-500'
              }`} />
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};

export default FloorPlan;