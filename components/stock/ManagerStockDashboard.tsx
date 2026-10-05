import React, { useState, useMemo } from 'react';
import { 
  StockProduct, 
  StockEvent, 
  ProductStockSummary, 
  StockLocation, 
  Staff, 
  UserRole 
} from '../../types';
import { STOCK_LOCATIONS } from '../../stockConstants';
import { 
  calculateWeeklyArrivalSpending, 
  exportJournalToCSV, 
  exportStockToCSV 
} from '../../utils/stockEngine';
import { CURRENCY } from '../../constants';
import { 
  AlertTriangle, 
  TrendingDown, 
  TrendingUp, 
  RotateCcw, 
  FileDown, 
  FileUp, 
  Plus, 
  Search, 
  Filter, 
  ShieldAlert, 
  Users, 
  History, 
  Layers, 
  DollarSign, 
  Check, 
  X, 
  Eye, 
  Trash2,
  Package,
  Calendar,
  Lock,
  ArrowLeft
} from 'lucide-react';

interface ManagerStockDashboardProps {
  products: StockProduct[];
  events: StockEvent[];
  summaries: Record<string, ProductStockSummary>;
  staffList: Staff[];
  onCancelEvent: (eventId: string, reason: string) => Promise<void>;
  onAddProduct: (product: Omit<StockProduct, 'id'>) => Promise<void>;
  onUpdateProduct: (product: StockProduct) => Promise<void>;
  onAddStaff: (staff: Omit<Staff, 'id'>) => Promise<void>;
  onToggleStaffActive: (staffId: string) => Promise<void>;
  onTriggerOpeningInventory: () => void;
  onBack?: () => void;
}

type ManagerSection = 'OVERVIEW' | 'DISCREPANCIES' | 'JOURNAL' | 'CATALOG' | 'STAFF';

export const ManagerStockDashboard: React.FC<ManagerStockDashboardProps> = ({
  products,
  events,
  summaries,
  staffList,
  onCancelEvent,
  onAddProduct,
  onUpdateProduct,
  onAddStaff,
  onToggleStaffActive,
  onTriggerOpeningInventory,
  onBack
}) => {
  const [currentSection, setCurrentSection] = useState<ManagerSection>('OVERVIEW');
  const [selectedLocation, setSelectedLocation] = useState<StockLocation | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  // Journal filters
  const [journalFilterType, setJournalFilterType] = useState<string>('ALL');
  const [journalFilterAuthor, setJournalFilterAuthor] = useState<string>('ALL');

  // New product modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdLocation, setNewProdLocation] = useState<StockLocation>('Bar');
  const [newProdBaseUnit, setNewProdBaseUnit] = useState('bouteille');
  const [newProdHasPackage, setNewProdHasPackage] = useState(false);
  const [newProdPackageName, setNewProdPackageName] = useState('Casier (12 btles)');
  const [newProdPackageFactor, setNewProdPackageFactor] = useState(12);
  const [newProdIsKey, setNewProdIsKey] = useState(false);
  const [newProdThreshold, setNewProdThreshold] = useState(10);
  const [newProdAliases, setNewProdAliases] = useState('');
  const [newProdPrice, setNewProdPrice] = useState(1000);

  // New staff modal
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPin, setNewStaffPin] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<UserRole>(UserRole.STOCK);

  // Cancellation prompt
  const [cancellingEventId, setCancellingEventId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Weekly spending
  const weeklySpending = useMemo(() => calculateWeeklyArrivalSpending(events), [events]);

  // Low stock products
  const lowStockProducts = useMemo(() => {
    return Object.values(summaries).filter(s => s.isLowStock || s.isOutOfStock);
  }, [summaries]);

  // Discrepancies from all COMPTAGE events
  const discrepancies = useMemo(() => {
    const list: Array<{
      eventId: string;
      productName: string;
      location: StockLocation;
      expected: number;
      counted: number;
      difference: number;
      author: string;
      timestamp: number;
      countType?: string;
    }> = [];

    events
      .filter(e => e.status !== 'CANCELLED' && e.type === 'COMPTAGE')
      .sort((a, b) => b.timestamp - a.timestamp)
      .forEach(e => {
        e.lines.forEach(line => {
          if (typeof line.difference === 'number' && line.difference !== 0) {
            list.push({
              eventId: e.id,
              productName: line.productName,
              location: line.location,
              expected: line.expectedQty ?? 0,
              counted: line.countedQty ?? line.baseQuantity,
              difference: line.difference,
              author: e.author,
              timestamp: e.timestamp,
              countType: e.countType
            });
          }
        });
      });

    return list;
  }, [events]);

  // Export handlers
  const handleExportJournal = () => {
    const csv = exportJournalToCSV(events);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `journal_stock_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleExportStock = () => {
    const csv = exportStockToCSV(summaries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `etat_stock_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Add Product Submit
  const handleCreateProduct = async () => {
    if (!newProdName.trim()) return;

    await onAddProduct({
      name: newProdName.trim(),
      location: newProdLocation,
      baseUnit: newProdBaseUnit.trim() || 'pièce',
      packageUnit: newProdHasPackage ? {
        name: newProdPackageName.trim(),
        factor: Number(newProdPackageFactor) || 12
      } : undefined,
      isKeyProduct: newProdIsKey,
      alertThreshold: Number(newProdThreshold) || 5,
      aliases: newProdAliases.split(',').map(s => s.trim()).filter(Boolean),
      price: Number(newProdPrice) || 0,
      active: true
    });

    setShowProductModal(false);
    setNewProdName('');
    setNewProdAliases('');
  };

  // Add Staff Submit
  const handleCreateStaff = async () => {
    if (!newStaffName.trim() || newStaffPin.length !== 4) return;

    await onAddStaff({
      name: newStaffName.trim(),
      pin: newStaffPin.trim(),
      role: newStaffRole,
      active: true
    });

    setShowStaffModal(false);
    setNewStaffName('');
    setNewStaffPin('');
  };

  // Filtered Journal
  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      const matchType = journalFilterType === 'ALL' || e.type === journalFilterType;
      const matchAuthor = journalFilterAuthor === 'ALL' || e.author === journalFilterAuthor;
      return matchType && matchAuthor;
    });
  }, [events, journalFilterType, journalFilterAuthor]);

  return (
    <div className="flex flex-col h-full overflow-hidden bg-charcoal">
      {/* Sub-navigation Tabs */}
      <div className="bg-charcoal-light/80 border-b border-white/5 p-2 sm:p-3 shrink-0 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {onBack && (
            <button
              onClick={onBack}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1 shrink-0 transition-colors mr-1"
              title="Retour au menu principal"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Accueil</span>
            </button>
          )}

          <button
            onClick={() => setCurrentSection('OVERVIEW')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              currentSection === 'OVERVIEW'
                ? 'bg-meat text-white shadow-md shadow-meat/20'
                : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Layers size={14} />
            <span>Vue d'ensemble</span>
          </button>

          <button
            onClick={() => setCurrentSection('DISCREPANCIES')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              currentSection === 'DISCREPANCIES'
                ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <ShieldAlert size={14} />
            <span>Écarts ({discrepancies.length})</span>
          </button>

          <button
            onClick={() => setCurrentSection('JOURNAL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              currentSection === 'JOURNAL'
                ? 'bg-meat text-white shadow-md shadow-meat/20'
                : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <History size={14} />
            <span>Journal</span>
          </button>

          <button
            onClick={() => setCurrentSection('CATALOG')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              currentSection === 'CATALOG'
                ? 'bg-meat text-white shadow-md shadow-meat/20'
                : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Package size={14} />
            <span>Catalogue</span>
          </button>

          <button
            onClick={() => setCurrentSection('STAFF')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              currentSection === 'STAFF'
                ? 'bg-meat text-white shadow-md shadow-meat/20'
                : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Users size={14} />
            <span>Employés</span>
          </button>
        </div>

        {/* Quick CSV Export Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleExportStock}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-semibold flex items-center gap-1 border border-white/5"
            title="Exporter l'état du stock en CSV"
          >
            <FileDown size={13} />
            <span className="hidden sm:inline">Export Stock</span>
          </button>
          <button
            onClick={handleExportJournal}
            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-semibold flex items-center gap-1 border border-white/5"
            title="Exporter le journal des événements en CSV"
          >
            <FileDown size={13} />
            <span className="hidden sm:inline">Export Journal</span>
          </button>
        </div>
      </div>

      {/* Main Section Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* ================= SECTION: OVERVIEW ================= */}
        {currentSection === 'OVERVIEW' && (
          <div className="space-y-4">
            {/* Compact Bento Metrics (3 KPIs on 1 single row) */}
            <div className="grid grid-cols-3 gap-2">
              {/* Metric 1: Dépenses Semaine */}
              <button 
                type="button"
                onClick={() => setCurrentSection('JOURNAL')}
                className="bg-neutral-900/90 hover:bg-neutral-800 border border-white/10 rounded-xl p-2.5 text-left transition-colors cursor-pointer"
              >
                <div className="text-[10px] text-neutral-400 font-medium truncate uppercase tracking-wider">Achats (Sem.)</div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base sm:text-lg font-bold font-mono text-white">
                    {weeklySpending.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-semibold text-meat">{CURRENCY}</span>
                </div>
              </button>

              {/* Metric 2: Alertes Stock Bas */}
              <button 
                type="button"
                onClick={() => setCurrentSection('OVERVIEW')}
                className="bg-neutral-900/90 hover:bg-neutral-800 border border-white/10 rounded-xl p-2.5 text-left transition-colors cursor-pointer"
              >
                <div className="text-[10px] text-neutral-400 font-medium truncate uppercase tracking-wider">Stock Bas</div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className={`text-base sm:text-lg font-bold font-mono ${lowStockProducts.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {lowStockProducts.length}
                  </span>
                  <span className="text-[10px] text-neutral-400">prod.</span>
                </div>
              </button>

              {/* Metric 3: Écarts Constatés */}
              <button 
                type="button"
                onClick={() => setCurrentSection('DISCREPANCIES')}
                className="bg-neutral-900/90 hover:bg-neutral-800 border border-white/10 rounded-xl p-2.5 text-left transition-colors cursor-pointer"
              >
                <div className="text-[10px] text-neutral-400 font-medium truncate uppercase tracking-wider">Écarts</div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className={`text-base sm:text-lg font-bold font-mono ${discrepancies.length > 0 ? 'text-red-400' : 'text-neutral-400'}`}>
                    {discrepancies.length}
                  </span>
                  <span className="text-[10px] text-neutral-400">lignes</span>
                </div>
              </button>
            </div>

            {/* Alert List if any */}
            {lowStockProducts.length > 0 && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
                <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2 font-mono mb-2">
                  <AlertTriangle size={15} />
                  <span>Produits sous le seuil d'alerte</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {lowStockProducts.map(s => (
                    <div 
                      key={s.product.id}
                      className="bg-black/40 border border-white/5 rounded-xl p-2.5 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-bold text-white">{s.product.name}</p>
                        <p className="text-[10px] text-neutral-400">{s.product.location}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-amber-400 block">
                          {s.currentStock} {s.product.baseUnit}(s)
                        </span>
                        <span className="text-[9px] text-neutral-500 font-mono">
                          Seuil: {s.product.alertThreshold}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Current Stock Breakdown by Location */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                    Stock actuel calculé par emplacement
                  </span>
                </div>

                <div className="flex gap-1 overflow-x-auto scrollbar-none">
                  {(['ALL', ...STOCK_LOCATIONS] as const).map(loc => (
                    <button
                      key={loc}
                      onClick={() => setSelectedLocation(loc)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        selectedLocation === loc
                          ? 'bg-white text-black'
                          : 'bg-white/5 text-neutral-400 hover:bg-white/10'
                      }`}
                    >
                      {loc === 'ALL' ? 'Tous' : loc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {Object.values(summaries)
                  .filter(s => selectedLocation === 'ALL' || s.product.location === selectedLocation)
                  .map(s => (
                    <div
                      key={s.product.id}
                      className="bg-charcoal-light/40 border border-white/5 rounded-xl p-3 flex items-center justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs text-white truncate">{s.product.name}</p>
                          {s.product.isKeyProduct && (
                            <span className="text-[9px] font-mono bg-amber-500/20 text-amber-300 px-1 rounded">
                              Clé
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-neutral-400 mt-0.5">
                          <span>{s.product.location} • </span>
                          <span>Dernier comptage: <strong className="text-neutral-300">{s.lastCountQty}</strong></span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 ml-2">
                        <span className={`text-sm font-bold font-mono ${
                          s.isOutOfStock 
                            ? 'text-red-400' 
                            : s.isLowStock 
                            ? 'text-amber-400' 
                            : 'text-white'
                        }`}>
                          {s.currentStock} {s.product.baseUnit}(s)
                        </span>
                        <span className="text-[9px] text-neutral-500 font-mono block">
                          Seuil: {s.product.alertThreshold}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= SECTION: DISCREPANCIES ================= */}
        {currentSection === 'DISCREPANCIES' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Écarts constatés lors des comptages</h3>
                <p className="text-xs text-neutral-400">
                  Calculé automatiquement : Stock calculé − Stock compté
                </p>
              </div>
              <span className="text-xs font-mono text-neutral-400">
                {discrepancies.length} écart(s)
              </span>
            </div>

            {discrepancies.length === 0 ? (
              <div className="bg-charcoal-light/40 border border-white/5 rounded-2xl p-8 text-center text-neutral-400">
                <Check size={28} className="mx-auto text-green-400 mb-2" />
                <p className="font-bold text-white text-sm">Aucun écart détecté</p>
                <p className="text-xs mt-1">Tous les comptages correspondent au stock calculé théorique.</p>
              </div>
            ) : (
              <div className="border border-white/5 rounded-2xl overflow-hidden bg-charcoal-light/30">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-black/40 border-b border-white/5 text-neutral-400 font-mono">
                      <tr>
                        <th className="p-3">Date / Heure</th>
                        <th className="p-3">Produit</th>
                        <th className="p-3">Emplacement</th>
                        <th className="p-3">Attendu</th>
                        <th className="p-3">Compté</th>
                        <th className="p-3">Écart</th>
                        <th className="p-3">Agent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {discrepancies.map((disc, idx) => {
                        const isShortage = disc.difference > 0; // expected > counted = missing items!
                        return (
                          <tr key={idx} className="hover:bg-white/5 transition-colors">
                            <td className="p-3 text-neutral-400 font-mono whitespace-nowrap">
                              {new Date(disc.timestamp).toLocaleString('fr-FR', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>
                            <td className="p-3 font-semibold text-white whitespace-nowrap">
                              {disc.productName}
                            </td>
                            <td className="p-3 text-neutral-400 whitespace-nowrap">
                              {disc.location}
                            </td>
                            <td className="p-3 font-mono text-neutral-300">
                              {disc.expected}
                            </td>
                            <td className="p-3 font-mono text-white font-bold">
                              {disc.counted}
                            </td>
                            <td className="p-3 font-mono font-black">
                              <span className={`px-2 py-0.5 rounded-full ${
                                isShortage 
                                  ? 'bg-red-500/20 text-red-400' 
                                  : 'bg-blue-500/20 text-blue-400'
                              }`}>
                                {isShortage ? `-${disc.difference} (Manquant)` : `+${Math.abs(disc.difference)} (Excédent)`}
                              </span>
                            </td>
                            <td className="p-3 text-neutral-300">
                              {disc.author}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= SECTION: JOURNAL ================= */}
        {currentSection === 'JOURNAL' && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Journal d'événements append-only</h3>
                <p className="text-xs text-neutral-400">
                  Audit trail immuable. Le gérant peut annuler n'importe quelle saisie sans limite de temps.
                </p>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2">
                <select
                  value={journalFilterType}
                  onChange={e => setJournalFilterType(e.target.value)}
                  className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
                >
                  <option value="ALL">Tous types</option>
                  <option value="ARRIVAGE">Réceptions marchandises</option>
                  <option value="COMPTAGE">Inventaires</option>
                  <option value="VENTES_BAR">Ventes Bar</option>
                  <option value="INVENTAIRE_OUVERTURE">Inventaire Ouverture</option>
                  <option value="CORRECTION">Corrections</option>
                </select>
              </div>
            </div>

            {/* Events List */}
            <div className="space-y-2">
              {filteredEvents.map(event => {
                const isCancelled = event.status === 'CANCELLED';
                return (
                  <div
                    key={event.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      isCancelled
                        ? 'bg-red-950/20 border-red-500/20 opacity-60'
                        : 'bg-charcoal-light/40 border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                            event.type === 'ARRIVAGE'
                              ? 'bg-meat/20 text-meat'
                              : event.type === 'COMPTAGE'
                              ? 'bg-amber-500/20 text-amber-300'
                              : event.type === 'VENTES_BAR'
                              ? 'bg-purple-500/20 text-purple-300'
                              : 'bg-white/10 text-neutral-300'
                          }`}>
                            {event.type}
                          </span>

                          <span className="text-xs font-bold text-white">
                            Par {event.author}
                          </span>

                          <span className="text-[11px] text-neutral-500 font-mono">
                            {new Date(event.timestamp).toLocaleString('fr-FR')}
                          </span>

                          {isCancelled && (
                            <span className="text-[10px] bg-red-500 text-white font-bold px-1.5 py-0.2 rounded">
                              ANNULÉ
                            </span>
                          )}
                        </div>

                        {/* Event Details */}
                        <div className="text-xs text-neutral-300 mt-2 space-y-0.5 font-mono">
                          {event.lines.map((l, i) => (
                            <div key={i} className="text-neutral-400">
                              • <strong className="text-white">{l.productName}</strong> : {l.countedQty ?? l.baseQuantity} {l.packageCount ? `(${l.packageCount} colis)` : ''}
                            </div>
                          ))}
                        </div>

                        {event.totalAmountFCFA && (
                          <p className="text-xs font-mono text-meat font-bold mt-1.5">
                            Montant payé: {event.totalAmountFCFA.toLocaleString()} {CURRENCY}
                          </p>
                        )}

                        {event.ticketPhotos && event.ticketPhotos.length > 0 && (
                          <div className="flex gap-1 mt-2">
                            {event.ticketPhotos.map((p, i) => (
                              <img key={i} src={p} alt="ticket" className="w-8 h-8 rounded object-cover border border-white/10" />
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Cancel Action for Manager */}
                      {!isCancelled && (
                        <button
                          onClick={() => {
                            setCancellingEventId(event.id);
                            setCancelReason('');
                          }}
                          className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 text-xs font-semibold transition-colors flex items-center gap-1 border border-white/5"
                        >
                          <RotateCcw size={13} />
                          <span>Annuler</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= SECTION: CATALOG ================= */}
        {currentSection === 'CATALOG' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Catalogue des Produits & Seuils</h3>
                <p className="text-xs text-neutral-400">
                  {products.length} produits suivis • {products.filter(p => p.isKeyProduct).length} produits clés pour comptage quotidien
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={onTriggerOpeningInventory}
                  className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-colors"
                >
                  Inventaire d'ouverture
                </button>

                <button
                  onClick={() => setShowProductModal(true)}
                  className="px-3 py-2 rounded-xl bg-meat hover:bg-meat-light text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-meat/20 transition-all"
                >
                  <Plus size={15} />
                  <span>Nouveau produit</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {products.map(product => (
                <div
                  key={product.id}
                  className="bg-charcoal-light/40 border border-white/5 rounded-2xl p-3.5 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-white">{product.name}</h4>
                      {product.isKeyProduct && (
                        <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">
                          Clé quotidien
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {product.location} • Unité: <strong>{product.baseUnit}</strong>
                      {product.packageUnit && ` • ${product.packageUnit.name} (x${product.packageUnit.factor})`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs text-neutral-400 font-mono">
                    <span>Seuil: <strong className="text-white">{product.alertThreshold}</strong></span>
                    <span>Prix: <strong className="text-white">{product.price.toLocaleString()} {CURRENCY}</strong></span>
                    {product.aliases.length > 0 && (
                      <span className="text-[10px] text-neutral-500">
                        Alias: {product.aliases.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= SECTION: STAFF ================= */}
        {currentSection === 'STAFF' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Gestion des Employés & PINs</h3>
                <p className="text-xs text-neutral-400">
                  Responsables des stocks et gérants. Authentification hors ligne par PIN 4 chiffres.
                </p>
              </div>

              <button
                onClick={() => setShowStaffModal(true)}
                className="px-3 py-2 rounded-xl bg-meat hover:bg-meat-light text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-meat/20 transition-all"
              >
                <Plus size={15} />
                <span>Ajouter un employé</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {staffList.map(st => (
                <div
                  key={st.id}
                  className="bg-charcoal-light/40 border border-white/5 rounded-2xl p-3.5 flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-bold text-sm text-white">{st.name}</h4>
                    <p className="text-xs text-neutral-400 mt-0.5 flex items-center gap-1 font-mono">
                      <span>Rôle: <strong>{st.role}</strong></span>
                      <span>• PIN: <strong>****</strong></span>
                    </p>
                  </div>

                  <button
                    onClick={() => onToggleStaffActive(st.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      st.active !== false
                        ? 'bg-green-500/20 text-green-300'
                        : 'bg-neutral-800 text-neutral-500'
                    }`}
                  >
                    {st.active !== false ? 'Actif' : 'Désactivé'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cancellation Prompt Modal */}
      {cancellingEventId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Confirmer l'annulation de la saisie</h3>
            <p className="text-xs text-neutral-400">
              L'événement sera marqué comme annulé et le stock théorique recalculé instantanément sans cet événement.
            </p>
            <input
              type="text"
              placeholder="Motif de l'annulation (facultatif)..."
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-400"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setCancellingEventId(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 text-neutral-300 text-xs font-semibold"
              >
                Retour
              </button>
              <button
                onClick={async () => {
                  await onCancelEvent(cancellingEventId, cancelReason);
                  setCancellingEventId(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs"
              >
                Confirmer l'annulation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-sm font-bold text-white">Nouveau Produit au Catalogue</h3>
              <button onClick={() => setShowProductModal(false)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="text-neutral-400 block mb-1">Nom du produit</label>
                <input
                  type="text"
                  placeholder="Ex: Guinness GM, Huile 25L..."
                  value={newProdName}
                  onChange={e => setNewProdName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-meat"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-neutral-400 block mb-1">Emplacement</label>
                  <select
                    value={newProdLocation}
                    onChange={e => setNewProdLocation(e.target.value as StockLocation)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-white focus:outline-none"
                  >
                    {STOCK_LOCATIONS.map(l => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Unité de base</label>
                  <input
                    type="text"
                    placeholder="bouteille, bol, tas..."
                    value={newProdBaseUnit}
                    onChange={e => setNewProdBaseUnit(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newProdHasPackage}
                    onChange={e => setNewProdHasPackage(e.target.checked)}
                    className="rounded text-meat focus:ring-0"
                  />
                  <span className="text-neutral-300 font-semibold">Possède une unité de colisage (Casier, Carton, Sac...)</span>
                </label>
                {newProdHasPackage && (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <input
                      type="text"
                      placeholder="Nom colis (ex: Casier)"
                      value={newProdPackageName}
                      onChange={e => setNewProdPackageName(e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="number"
                      placeholder="Facteur (ex: 12)"
                      value={newProdPackageFactor}
                      onChange={e => setNewProdPackageFactor(Number(e.target.value))}
                      className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5 text-white"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-neutral-400 block mb-1">Seuil d'alerte</label>
                  <input
                    type="number"
                    value={newProdThreshold}
                    onChange={e => setNewProdThreshold(Number(e.target.value))}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Prix de vente (FCFA)</label>
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(Number(e.target.value))}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">Alias tickets manuscrits (séparés par virgule)</label>
                <input
                  type="text"
                  placeholder="Ex: BB, Lomé, BBGM"
                  value={newProdAliases}
                  onChange={e => setNewProdAliases(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newProdIsKey}
                    onChange={e => setNewProdIsKey(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-0"
                  />
                  <span className="text-amber-300 font-bold">Produit clé (inclus au comptage quotidien rapide &lt; 3 min)</span>
                </label>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowProductModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 text-neutral-300 text-xs font-semibold"
              >
                Annuler
              </button>
              <button
                onClick={handleCreateProduct}
                className="flex-1 py-2.5 rounded-xl bg-meat hover:bg-meat-light text-white font-bold text-xs"
              >
                Créer le produit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Staff Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5 max-w-sm w-full shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-sm font-bold text-white">Ajouter un employé</h3>
              <button onClick={() => setShowStaffModal(false)} className="text-neutral-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="text-neutral-400 block mb-1">Prénom / Nom</label>
                <input
                  type="text"
                  placeholder="Ex: Koffi, Afi..."
                  value={newStaffName}
                  onChange={e => setNewStaffName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">Code PIN (4 chiffres)</label>
                <input
                  type="password"
                  maxLength={4}
                  placeholder="Ex: 1111"
                  value={newStaffPin}
                  onChange={e => setNewStaffPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-white font-mono tracking-widest text-center text-sm"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">Rôle</label>
                <select
                  value={newStaffRole}
                  onChange={e => setNewStaffRole(e.target.value as UserRole)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-white"
                >
                  <option value={UserRole.STOCK}>Responsable des stocks</option>
                  <option value={UserRole.MANAGER}>Gérant (Accès complet)</option>
                  <option value={UserRole.WAITER}>Serveur</option>
                  <option value={UserRole.CHEF}>Cuisine</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowStaffModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/5 text-neutral-300 text-xs font-semibold"
              >
                Annuler
              </button>
              <button
                onClick={handleCreateStaff}
                className="flex-1 py-2.5 rounded-xl bg-meat hover:bg-meat-light text-white font-bold text-xs"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
