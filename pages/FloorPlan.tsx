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

  const getTableColor = (status: TableStatus) => {
    switch (status) {
      case TableStatus.AVAILABLE: return 'border-white/10 bg-white/5 text-neutral-300';
      case TableStatus.OCCUPIED: return 'border-meat-dark/50 bg-meat/10 text-meat-light';
      case TableStatus.ATTENTION: return 'border-amber-900/50 bg-amber-900/10 text-amber-500';
      default: return 'border-neutral-800 bg-neutral-900 text-neutral-500';
    }
  };

  const getOrderTotal = (tableId: number) => {
    // Find active order for this table
    const order = orders.find(o => o.tableId === tableId && o.status !== 'PAID');
    return order ? order.total.toLocaleString() + ' FCFA' : 'Free';
  };

  const getOrderTime = (tableId: number) => {
     const order = orders.find(o => o.tableId === tableId && o.status !== 'PAID');
     if (!order) return '';
     const minutes = Math.floor((Date.now() - order.createdAt) / 60000);
     return `${minutes} min`;
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Salle Principale</h2>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-neutral-600"></span> Libre</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-meat"></span> Occupé</div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[160px]">
        {tables.map(table => (
          <GlassCard
            key={table.id}
            onClick={() => onTableSelect(table.id)}
            hoverEffect
            className={`flex flex-col justify-between p-4 border-2 ${getTableColor(table.status)}`}
          >
            <div className="flex justify-between items-start">
              <span className="text-2xl font-bold opacity-80">T{table.id}</span>
              <div className="flex items-center gap-1 text-xs opacity-60">
                <Users size={14} />
                <span>{table.seats}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
               {table.status !== TableStatus.AVAILABLE && (
                 <>
                   <span className="text-xs font-mono opacity-70">{getOrderTime(table.id)}</span>
                   <span className="text-lg font-semibold">{getOrderTotal(table.id)}</span>
                 </>
               )}
               {table.status === TableStatus.AVAILABLE && (
                 <span className="text-sm opacity-50">Appuyer pour placer</span>
               )}
            </div>
            
            {/* Status indicator line */}
            <div className={`h-1 w-full rounded-full ${
                table.status === TableStatus.AVAILABLE ? 'bg-neutral-700' :
                table.status === TableStatus.OCCUPIED ? 'bg-meat' : 'bg-amber-500'
            }`} />
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export default FloorPlan;