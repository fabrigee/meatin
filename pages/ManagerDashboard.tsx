import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { OrderStatus } from '../types';
import { CURRENCY } from '../constants';
import { calculateAllProductsStock, calculateWeeklyArrivalSpending } from '../utils/stockEngine';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import GlassCard from '../components/ui/GlassCard';
import { Banknote, ShoppingCart, TrendingUp, AlertTriangle, Clock, CheckCircle, Package, ArrowRight } from 'lucide-react';

const ManagerDashboard: React.FC = () => {
  const { orders, stockProducts, stockEvents } = useApp();

  // Separate Paid Revenue vs Open/Unpaid Orders
  const paidOrders = useMemo(() => orders.filter(o => o.status === OrderStatus.PAID && o.total > 0), [orders]);
  const openOrders = useMemo(() => orders.filter(o => o.status !== OrderStatus.PAID && o.total > 0), [orders]);
  const allValidOrders = useMemo(() => orders.filter(o => o.total > 0), [orders]);

  const paidRevenue = useMemo(() => paidOrders.reduce((acc, o) => acc + o.total, 0), [paidOrders]);
  const openRevenue = useMemo(() => openOrders.reduce((acc, o) => acc + o.total, 0), [openOrders]);
  const totalOrdersCount = allValidOrders.length;
  const avgOrderValue = totalOrdersCount > 0 ? Math.round((paidRevenue + openRevenue) / totalOrdersCount) : 0;

  // Real Hourly Sales aggregated from actual orders (Zero fake data)
  const hourlyChartData = useMemo(() => {
    const hoursMap = new Map<number, { hourLabel: string; encaisse: number; enCours: number }>();
    const defaultHours = [12, 13, 14, 15, 18, 19, 20, 21, 22];
    defaultHours.forEach(h => {
      hoursMap.set(h, { hourLabel: `${h}h`, encaisse: 0, enCours: 0 });
    });

    allValidOrders.forEach(order => {
      const ts = typeof order.createdAt === 'number' ? order.createdAt : Date.now();
      const h = new Date(ts).getHours();
      const current = hoursMap.get(h) || { hourLabel: `${h}h`, encaisse: 0, enCours: 0 };
      if (order.status === OrderStatus.PAID) {
        current.encaisse += order.total;
      } else {
        current.enCours += order.total;
      }
      hoursMap.set(h, current);
    });

    return Array.from(hoursMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([_, val]) => val);
  }, [allValidOrders]);

  // Real Stock Summaries & Low Stock Alerts from Catalogue
  const stockSummaries = useMemo(() => {
    return calculateAllProductsStock(stockProducts, stockEvents);
  }, [stockProducts, stockEvents]);

  const lowStockItems = useMemo(() => {
    return Object.values(stockSummaries).filter(s => s.isLowStock || s.isOutOfStock);
  }, [stockSummaries]);

  const weeklyPurchases = useMemo(() => {
    return calculateWeeklyArrivalSpending(stockEvents);
  }, [stockEvents]);

  return (
    <div className="p-4 sm:p-6 overflow-y-auto h-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">Tableau de Bord & Rapports</h2>
          <p className="text-xs text-neutral-400">Données réelles calculées en direct depuis la salle et le stock</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-5 flex items-center gap-4">
           <div className="p-3.5 rounded-2xl bg-green-500/15 text-green-400 shrink-0">
             <Banknote size={24} />
           </div>
           <div>
             <p className="text-xs text-neutral-400 font-medium">CA Encaissé (Payé)</p>
             <h3 className="text-xl font-bold font-mono text-white">
               {paidRevenue.toLocaleString()} {CURRENCY}
             </h3>
             <span className="text-[11px] text-neutral-500">{paidOrders.length} commande(s) réglée(s)</span>
           </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center gap-4">
           <div className="p-3.5 rounded-2xl bg-amber-500/15 text-amber-400 shrink-0">
             <Clock size={24} />
           </div>
           <div>
             <p className="text-xs text-neutral-400 font-medium">En cours (Non encaissé)</p>
             <h3 className="text-xl font-bold font-mono text-amber-300">
               {openRevenue.toLocaleString()} {CURRENCY}
             </h3>
             <span className="text-[11px] text-neutral-500">{openOrders.length} table(s) ouverte(s)</span>
           </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center gap-4">
           <div className="p-3.5 rounded-2xl bg-blue-500/15 text-blue-400 shrink-0">
             <ShoppingCart size={24} />
           </div>
           <div>
             <p className="text-xs text-neutral-400 font-medium">Total Commandes</p>
             <h3 className="text-xl font-bold font-mono text-white">{totalOrdersCount}</h3>
             <span className="text-[11px] text-neutral-500">Aujourd'hui</span>
           </div>
        </GlassCard>

        <GlassCard className="p-5 flex items-center gap-4">
           <div className="p-3.5 rounded-2xl bg-meat/15 text-meat shrink-0">
             <TrendingUp size={24} />
           </div>
           <div>
             <p className="text-xs text-neutral-400 font-medium">Panier Moyen</p>
             <h3 className="text-xl font-bold font-mono text-white">
               {avgOrderValue.toLocaleString()} {CURRENCY}
             </h3>
             <span className="text-[11px] text-neutral-500">Sur l'ensemble des tables</span>
           </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-8">
        {/* Real Hourly Chart */}
        <GlassCard className="p-5 sm:p-6 min-h-[380px] flex flex-col">
           <div className="flex items-center justify-between mb-4">
             <div>
               <h3 className="text-base sm:text-lg font-bold">Activité horaire réelle ({CURRENCY})</h3>
               <p className="text-xs text-neutral-400">Répartition par heure entre CA encaissé et commandes en cours</p>
             </div>
           </div>
           <div className="h-[280px] w-full mt-auto">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={hourlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="hourLabel" stroke="#888" fontSize={12} />
                  <YAxis stroke="#888" fontSize={12} />
                  <Tooltip 
                    formatter={(value: number) => `${Number(value).toLocaleString()} ${CURRENCY}`}
                    contentStyle={{ backgroundColor: '#181818', border: '1px solid #333', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Bar dataKey="encaisse" name="CA Encaissé" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="enCours" name="En cours (Salle)" stackId="a" fill="#D32F2F" radius={[4, 4, 0, 0]} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </GlassCard>

        {/* Real Stock Alerts & Stock Summary */}
        <GlassCard className="p-5 sm:p-6 flex flex-col justify-between">
           <div>
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-base sm:text-lg font-bold flex items-center gap-2">
                 <AlertTriangle className={lowStockItems.length > 0 ? 'text-amber-500' : 'text-emerald-400'} size={20} />
                 <span>Alertes Stock du Catalogue</span>
               </h3>
               <button
                 type="button"
                 onClick={() => { window.location.hash = '#stock'; }}
                 className="text-xs font-semibold text-meat hover:text-white flex items-center gap-1 transition-colors"
               >
                 <span>Ouvrir le Stock</span>
                 <ArrowRight size={14} />
               </button>
             </div>

             {lowStockItems.length === 0 ? (
               <div className="p-6 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-center my-2">
                 <CheckCircle size={28} className="text-emerald-400 mx-auto mb-2" />
                 <p className="text-sm font-bold text-white">Tous les produits sont au-dessus du seuil d'alerte</p>
                 <p className="text-xs text-neutral-400 mt-1">
                   {stockProducts.length} produits suivis (Bar, Cuisine, Congélateur, Réserve)
                 </p>
               </div>
             ) : (
               <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                 {lowStockItems.map(summary => (
                   <div
                     key={summary.product.id}
                     className={`flex justify-between items-center p-3 bg-neutral-800/60 rounded-xl border-l-4 ${
                       summary.isOutOfStock ? 'border-red-500' : 'border-amber-500'
                     }`}
                   >
                     <div>
                       <p className="font-semibold text-sm text-white">{summary.product.name}</p>
                       <p className="text-xs text-neutral-400">
                         {summary.product.location} · Stock actuel : <strong>{summary.currentStock} {summary.product.baseUnit}(s)</strong> (Seuil : {summary.product.alertThreshold})
                       </p>
                     </div>
                     <button
                       type="button"
                       onClick={() => { window.location.hash = '#stock'; }}
                       className="text-xs bg-white/10 px-3 py-1.5 rounded-lg hover:bg-white/20 font-semibold shrink-0"
                     >
                       Réceptionner
                     </button>
                   </div>
                 ))}
               </div>
             )}
           </div>
           
           <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-meat/20 text-meat">
                  <Package size={20} />
                </div>
                <div>
                  <h4 className="text-white text-xs sm:text-sm font-bold">Synthèse Approvisionnement (7 derniers jours)</h4>
                  <p className="text-xs text-neutral-400">
                    Achats marchandises enregistrés : <strong className="text-white font-mono">{weeklyPurchases.toLocaleString()} {CURRENCY}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { window.location.hash = '#stock'; }}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white shrink-0"
              >
                Gérer
              </button>
           </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default ManagerDashboard;