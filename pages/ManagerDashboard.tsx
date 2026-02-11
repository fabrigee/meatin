import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import GlassCard from '../components/ui/GlassCard';
import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle } from 'lucide-react';

const ManagerDashboard: React.FC = () => {
  const { orders } = useApp();

  // Calculate stats
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Mock chart data - In real app, aggregate from orders
  const data = [
    { name: '12h', sales: 45000 },
    { name: '13h', sales: 125000 },
    { name: '14h', sales: 85000 },
    { name: '19h', sales: 65000 },
    { name: '20h', sales: 180000 },
    { name: '21h', sales: 140000 },
  ];

  return (
    <div className="p-6 overflow-y-auto h-full">
      <h2 className="text-2xl font-bold mb-6">Tableau de Bord</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <GlassCard className="p-6 flex items-center gap-4">
           <div className="p-4 rounded-full bg-green-500/10 text-green-500">
             <DollarSign size={24} />
           </div>
           <div>
             <p className="text-sm text-neutral-400">Revenu Total</p>
             <h3 className="text-2xl font-bold">{totalRevenue.toLocaleString()} FCFA</h3>
           </div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center gap-4">
           <div className="p-4 rounded-full bg-blue-500/10 text-blue-500">
             <ShoppingCart size={24} />
           </div>
           <div>
             <p className="text-sm text-neutral-400">Commandes</p>
             <h3 className="text-2xl font-bold">{totalOrders}</h3>
           </div>
        </GlassCard>

        <GlassCard className="p-6 flex items-center gap-4">
           <div className="p-4 rounded-full bg-amber-500/10 text-amber-500">
             <TrendingUp size={24} />
           </div>
           <div>
             <p className="text-sm text-neutral-400">Panier Moyen</p>
             <h3 className="text-2xl font-bold">{Math.round(avgOrderValue).toLocaleString()} FCFA</h3>
           </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6 min-h-[400px]">
           <h3 className="text-lg font-bold mb-4">Ventes par Heure</h3>
           <div className="h-[300px] w-full">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="name" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E1E1E', border: '1px solid #333', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="sales" fill="#D32F2F" radius={[4, 4, 0, 0]} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </GlassCard>

        <GlassCard className="p-6">
           <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
             <AlertTriangle className="text-amber-500" size={20} />
             Alertes Stock (IA Prédictive)
           </h3>
           <div className="space-y-4">
             <div className="flex justify-between items-center p-3 bg-neutral-800/50 rounded-lg border-l-4 border-red-500">
               <div>
                 <p className="font-medium">Entrecôte Premium</p>
                 <p className="text-xs text-neutral-400">Stock critique: 4 unités</p>
               </div>
               <button className="text-xs bg-white/10 px-3 py-1 rounded hover:bg-white/20">Commander</button>
             </div>
             <div className="flex justify-between items-center p-3 bg-neutral-800/50 rounded-lg border-l-4 border-amber-500">
               <div>
                 <p className="font-medium">Pils Togolaise</p>
                 <p className="text-xs text-neutral-400">Prévision rupture: 22h00</p>
               </div>
               <button className="text-xs bg-white/10 px-3 py-1 rounded hover:bg-white/20">Commander</button>
             </div>
           </div>
           
           <div className="mt-8 p-4 bg-blue-900/10 rounded-xl border border-blue-900/30">
              <h4 className="text-blue-400 text-sm font-bold mb-2">OTR Compliance</h4>
              <p className="text-xs text-neutral-400">Module de facturation normalisée actif. Dernière synchronisation: Il y a 5 min.</p>
           </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default ManagerDashboard;