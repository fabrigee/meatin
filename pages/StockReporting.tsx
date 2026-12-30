import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, StockEvent, StockLocation } from '../types';
import { calculateAllProductsStock, calculateWeeklyArrivalSpending } from '../utils/stockEngine';
import { ArrivalCartView } from '../components/stock/ArrivalCartView';
import { BlindCountView } from '../components/stock/BlindCountView';
import { BarSalesView } from '../components/stock/BarSalesView';
import { ManagerStockDashboard } from '../components/stock/ManagerStockDashboard';
import { UndoBanner } from '../components/stock/UndoBanner';
import { CURRENCY } from '../constants';
import { 
  Package, 
  ClipboardCheck, 
  Beer, 
  ShieldCheck, 
  Wifi, 
  WifiOff, 
  LogOut, 
  User,
  ChevronRight,
  Sparkles,
  Calendar,
  AlertTriangle
} from 'lucide-react';

type StockAction = 'HUB' | 'ARRIVAL' | 'COUNT' | 'BAR_SALES' | 'MANAGER';

const StockReporting: React.FC = () => {
  const {
    role,
    setRole,
    stockProducts,
    stockEvents,
    currentStaffName,
    recordStockEvent,
    cancelStockEvent,
    addStockProduct,
    updateStockProduct,
    staffList,
    addStaffMember,
    toggleStaffActive,
    isOffline,
    addNotification
  } = useApp();

  const isManager = role === UserRole.MANAGER;

  // Active view: default to HUB (Solution 3: Focus Décisionnel)
  const [activeAction, setActiveAction] = useState<StockAction>('HUB');
  const [isOpeningInventoryMode, setIsOpeningInventoryMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reconstruct stock summaries from the append-only events
  const stockSummaries = useMemo(() => {
    return calculateAllProductsStock(stockProducts, stockEvents);
  }, [stockProducts, stockEvents]);

  // Bar products subset
  const barProducts = useMemo(() => {
    return stockProducts.filter(p => p.location === 'Bar');
  }, [stockProducts]);

  // Key stats for the Hub
  const lowStockCount = useMemo(() => {
    return Object.values(stockSummaries).filter(s => s.isLowStock || s.isOutOfStock).length;
  }, [stockSummaries]);

  const weeklySpending = useMemo(() => {
    return calculateWeeklyArrivalSpending(stockEvents);
  }, [stockEvents]);

  const discrepanciesCount = useMemo(() => {
    let count = 0;
    stockEvents
      .filter(e => e.status !== 'CANCELLED' && e.type === 'COMPTAGE')
      .forEach(e => {
        e.lines.forEach(l => {
          if (typeof l.difference === 'number' && l.difference !== 0) count++;
        });
      });
    return count;
  }, [stockEvents]);

  // Find the most recent active event for the 10-minute undo banner (excluding seed event)
  const mostRecentActiveEvent = useMemo(() => {
    const active = stockEvents.filter(e => e.status !== 'CANCELLED' && e.id !== 'init-opening-event');
    return active.length > 0 ? active[0] : null;
  }, [stockEvents]);

  // Last real count event (excluding initial seed baseline)
  const lastCountEvent = useMemo(() => {
    return stockEvents.find(
      e => e.status !== 'CANCELLED' &&
           e.id !== 'init-opening-event' &&
           (e.type === 'COMPTAGE' || e.type === 'INVENTAIRE_OUVERTURE')
    );
  }, [stockEvents]);

  // Dynamic count of active key products
  const keyProductsCount = useMemo(() => {
    return stockProducts.filter(p => p.isKeyProduct && p.active).length;
  }, [stockProducts]);

  // Count how many drinks were automatically deducted via POS table orders today
  const autoDeductedDrinksToday = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return stockEvents
      .filter(e => e.status !== 'CANCELLED' && e.type === 'VENTES_BAR' && e.device === 'Caisse Salle (Auto)' && e.serviceDate === todayStr)
      .reduce((acc, e) => acc + e.lines.reduce((s, l) => s + l.baseQuantity, 0), 0);
  }, [stockEvents]);

  // Handle Arrivage Submit (F1)
  const handleArrivalSubmit = async (data: {
    lines: Array<{
      productId: string;
      productName: string;
      location: StockLocation;
      baseQuantity: number;
      packageCount?: number;
    }>;
    totalAmountFCFA?: number;
    notes?: string;
  }) => {
    setIsSubmitting(true);
    try {
      await recordStockEvent({
        type: 'ARRIVAGE',
        author: currentStaffName,
        device: isManager ? 'Mobile Gérant' : 'Téléphone de service',
        lines: data.lines,
        totalAmountFCFA: data.totalAmountFCFA,
        notes: data.notes
      });
      addNotification("Réception enregistrée avec succès !");
      setActiveAction('HUB');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Blind Count Submit (F2 & F3)
  const handleCountSubmit = async (data: {
    countType: 'DAILY' | 'WEEKLY' | 'OPENING';
    durationSeconds: number;
    lines: Array<{
      productId: string;
      productName: string;
      location: StockLocation;
      baseQuantity: number;
      countedQty: number;
    }>;
  }) => {
    setIsSubmitting(true);
    try {
      const enrichedLines = data.lines.map(line => {
        const summary = stockSummaries[line.productId];
        const expected = summary ? summary.currentStock : 0;
        const diff = expected - line.countedQty;
        return {
          ...line,
          expectedQty: expected,
          difference: diff
        };
      });

      const eventType = data.countType === 'OPENING' ? 'INVENTAIRE_OUVERTURE' : 'COMPTAGE';

      await recordStockEvent({
        type: eventType,
        author: currentStaffName,
        device: isManager ? 'Mobile Gérant' : 'Téléphone de service',
        countType: data.countType,
        durationSeconds: data.durationSeconds,
        lines: enrichedLines,
        notes: data.countType === 'OPENING' 
          ? "Inventaire d'ouverture validé" 
          : `Inventaire ${data.countType === 'DAILY' ? 'quotidien' : 'hebdomadaire'} en ${Math.round(data.durationSeconds)}s`
      });

      setIsOpeningInventoryMode(false);
      addNotification("Inventaire validé ! Les stocks sont mis à jour.");
      setActiveAction('HUB');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Bar Sales Submit (F4)
  const handleBarSalesSubmit = async (data: {
    serviceDate: string;
    lines: Array<{
      productId: string;
      productName: string;
      location: 'Bar';
      baseQuantity: number;
    }>;
    ticketPhotos: string[];
    notes?: string;
  }) => {
    setIsSubmitting(true);
    try {
      await recordStockEvent({
        type: 'VENTES_BAR',
        author: currentStaffName,
        device: isManager ? 'Mobile Gérant' : 'Téléphone de service',
        serviceDate: data.serviceDate,
        lines: data.lines,
        ticketPhotos: data.ticketPhotos,
        notes: data.notes
      });
      addNotification("Ventes comptoir enregistrées !");
      setActiveAction('HUB');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Undo (F5)
  const handleUndo = async (event: StockEvent) => {
    await cancelStockEvent(event.id, `Annulé par ${currentStaffName}`);
  };

  const handleLogout = () => {
    setRole(null);
    window.location.hash = '';
  };

  const todayFormatted = useMemo(() => {
    const str = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(new Date());
    return str.charAt(0).toUpperCase() + str.slice(1);
  }, []);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-charcoal">
      {/* 10-Minute Undo Banner (F5) */}
      <UndoBanner
        lastEvent={mostRecentActiveEvent}
        currentAuthor={currentStaffName}
        isManager={isManager}
        onUndo={handleUndo}
      />

      {/* Main View Router */}
      <main className="flex-1 overflow-hidden relative">
        {/* ================= VIEW 1: HUB D'ACCUEIL ÉPURÉ ================= */}
        {activeAction === 'HUB' && (
          <div className="flex flex-col h-full overflow-y-auto">
            {/* Top Micro-Header (ONLY for standalone STOCK role where Layout top bar is hidden) */}
            {role === UserRole.STOCK && (
              <header className="px-4 py-2.5 bg-neutral-900/90 border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-meat/20 text-meat flex items-center justify-center font-bold text-xs">
                    <User size={15} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-white">{currentStaffName}</span>
                    <span className="text-[10px] font-mono text-emerald-300 font-bold">
                      · Stock
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className={`flex items-center gap-1 text-[11px] font-mono ${
                    isOffline ? 'text-amber-300' : 'text-green-400'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isOffline ? 'bg-amber-400' : 'bg-green-400 animate-pulse'}`} />
                    <span>{isOffline ? 'Hors-ligne' : 'En ligne'}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
                    title="Changer d'utilisateur / Quitter"
                  >
                    <LogOut size={15} />
                  </button>
                </div>
              </header>
            )}

            {/* Hub Center Content */}
            <div className="max-w-md w-full mx-auto px-4 py-5 flex-1 flex flex-col justify-between">
              <div>
                {/* Greeting & Date */}
                <div className="mb-5">
                  <span className="text-xs text-neutral-400 font-mono block">
                    {todayFormatted}
                  </span>
                  <h1 className="text-xl font-black text-white tracking-tight mt-0.5">
                    Gestion du Stock
                  </h1>
                  {lastCountEvent ? (
                    <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>
                        Dernier inventaire validé par {lastCountEvent.author} à{' '}
                        {new Date(lastCountEvent.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </p>
                  ) : (
                    <p className="text-[11px] text-neutral-400 mt-1 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      <span>Aucun inventaire pointé aujourd'hui</span>
                    </p>
                  )}
                </div>

                {/* The 3 Primary Action Tiles */}
                <div className="space-y-2.5 sm:space-y-3">
                  {/* Tile 1: Réception marchandises */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpeningInventoryMode(false);
                      setActiveAction('ARRIVAL');
                    }}
                    className="w-full text-left p-3.5 sm:p-4 rounded-2xl bg-neutral-900/90 hover:bg-neutral-850 active:scale-[0.98] border border-meat/25 hover:border-meat/50 flex items-center justify-between transition-all group shadow-md shadow-black/20"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-meat/20 border border-meat/30 text-meat flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <Package size={22} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-base font-bold text-white group-hover:text-rose-300 transition-colors truncate">
                            1. Réception marchandises
                          </span>
                          <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                            · Casiers & kg
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5 truncate">
                          Entrées livraisons, colisages & factures
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-neutral-500 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                  </button>

                  {/* Tile 2: Ventes comptoir / Tickets papier */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpeningInventoryMode(false);
                      setActiveAction('BAR_SALES');
                    }}
                    className="w-full text-left p-3.5 sm:p-4 rounded-2xl bg-neutral-900/90 hover:bg-neutral-850 active:scale-[0.98] border border-purple-500/25 hover:border-purple-500/50 flex items-center justify-between transition-all group shadow-md shadow-black/20"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <Beer size={22} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-base font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                            2. Ventes comptoir (Tickets papier)
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5 truncate">
                          {autoDeductedDrinksToday > 0
                            ? `${autoDeductedDrinksToday} boisson(s) déjà déduite(s) via les tables encaissées`
                            : 'Hors tables de salle (déduites automatiquement à l\'encaissement)'}
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-neutral-500 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                  </button>

                  {/* Tile 3: Inventaire du jour */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpeningInventoryMode(false);
                      setActiveAction('COUNT');
                    }}
                    className="w-full text-left p-3.5 sm:p-4 rounded-2xl bg-neutral-900/90 hover:bg-neutral-850 active:scale-[0.98] border border-amber-500/25 hover:border-amber-500/50 flex items-center justify-between transition-all group shadow-md shadow-black/20"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <ClipboardCheck size={22} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-base font-bold text-white group-hover:text-amber-300 transition-colors truncate">
                            3. Inventaire du jour
                          </span>
                          <span className="text-[10px] font-mono text-amber-300 font-semibold shrink-0">
                            · {keyProductsCount} clés
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5 truncate">
                          Pointage rapide à l'aveugle (&lt; 3 min)
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-neutral-500 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                  </button>
                </div>
              </div>

              {/* Bottom Supervision Tile: Espace Gérant */}
              <div className="pt-4 sm:pt-6">
                <button
                  type="button"
                  onClick={() => setActiveAction('MANAGER')}
                  className="w-full text-left p-3 rounded-2xl bg-neutral-900/60 hover:bg-neutral-900 border border-white/10 hover:border-blue-500/40 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                      <ShieldCheck size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                        Espace Gérant & Audit
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono text-neutral-400 flex-wrap">
                        <span className="whitespace-nowrap">
                          Écarts: <strong className={discrepanciesCount > 0 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{discrepanciesCount}</strong>
                        </span>
                        <span className="text-white/20">•</span>
                        <span className="whitespace-nowrap">
                          Stock bas: <strong className={lowStockCount > 0 ? 'text-amber-400 font-bold' : 'text-neutral-300'}>{lowStockCount}</strong>
                        </span>
                        <span className="text-white/20">•</span>
                        <span className="whitespace-nowrap">
                          Achats: <strong className="text-white">{weeklySpending.toLocaleString()} F</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-neutral-500 group-hover:text-white transition-colors shrink-0 ml-2" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= VIEW 2: ARRIVAGE PLEIN ÉCRAN ================= */}
        {activeAction === 'ARRIVAL' && (
          <ArrivalCartView
            products={stockProducts}
            onSubmitArrival={handleArrivalSubmit}
            isSubmitting={isSubmitting}
            onBack={() => setActiveAction('HUB')}
          />
        )}

        {/* ================= VIEW 3: COMPTAGE PLEIN ÉCRAN ================= */}
        {activeAction === 'COUNT' && (
          <BlindCountView
            products={stockProducts}
            isOpeningInventory={isOpeningInventoryMode}
            onSubmitCount={handleCountSubmit}
            isSubmitting={isSubmitting}
            onBack={() => {
              setIsOpeningInventoryMode(false);
              setActiveAction('HUB');
            }}
          />
        )}

        {/* ================= VIEW 4: VENTES BAR PLEIN ÉCRAN ================= */}
        {activeAction === 'BAR_SALES' && (
          <BarSalesView
            barProducts={barProducts}
            onSubmitBarSales={handleBarSalesSubmit}
            isSubmitting={isSubmitting}
            onBack={() => setActiveAction('HUB')}
          />
        )}

        {/* ================= VIEW 5: GÉRANT PLEIN ÉCRAN ================= */}
        {activeAction === 'MANAGER' && (
          <ManagerStockDashboard
            products={stockProducts}
            events={stockEvents}
            summaries={stockSummaries}
            staffList={staffList}
            onCancelEvent={(id, reason) => cancelStockEvent(id, reason)}
            onAddProduct={addStockProduct}
            onUpdateProduct={updateStockProduct}
            onAddStaff={addStaffMember}
            onToggleStaffActive={toggleStaffActive}
            onTriggerOpeningInventory={() => {
              setIsOpeningInventoryMode(true);
              setActiveAction('COUNT');
            }}
            onBack={() => setActiveAction('HUB')}
          />
        )}
      </main>
    </div>
  );
};

export default StockReporting;
