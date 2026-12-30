import React, { useState, useMemo } from 'react';
import { StockProduct } from '../../types';
import { TicketPhotoCapture } from './TicketPhotoCapture';
import { VirtualNumpad } from './VirtualNumpad';
import { Wine, Beer, Check, Plus, Minus, Hash, Trash2, Calendar, Search, ArrowLeft } from 'lucide-react';
import { CURRENCY } from '../../constants';

interface BarSalesViewProps {
  barProducts: StockProduct[];
  onSubmitBarSales: (data: {
    serviceDate: string;
    lines: Array<{
      productId: string;
      productName: string;
      location: 'Bar';
      baseQuantity: number;
    }>;
    ticketPhotos: string[];
    notes?: string;
  }) => Promise<void>;
  isSubmitting: boolean;
  onBack?: () => void;
}

export const BarSalesView: React.FC<BarSalesViewProps> = ({
  barProducts,
  onSubmitBarSales,
  isSubmitting,
  onBack
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [serviceDate, setServiceDate] = useState(todayStr);
  const [search, setSearch] = useState('');
  
  // Quantities sold from tickets: productId -> number
  const [soldQuantities, setSoldQuantities] = useState<Record<string, number>>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  const [showNumpad, setShowNumpad] = useState(false);
  const [numpadProductId, setNumpadProductId] = useState<string | null>(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  // Filtered drinks
  const filteredDrinks = useMemo(() => {
    return barProducts.filter(p => {
      const matchSearch = search.trim() === '' ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.aliases.some(a => a.toLowerCase().includes(search.toLowerCase()));
      return matchSearch && p.active;
    });
  }, [barProducts, search]);

  const handleQtyChange = (productId: string, val: number) => {
    setSoldQuantities(prev => ({
      ...prev,
      [productId]: Math.max(0, val)
    }));
  };

  const handleQuickAdd = (productId: string, amount: number) => {
    setSoldQuantities(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + amount
    }));
  };

  const totalSoldDrinks = useMemo(() => {
    return Object.values(soldQuantities).reduce((acc, q) => acc + (q || 0), 0);
  }, [soldQuantities]);

  const selectedCount = useMemo(() => {
    return Object.values(soldQuantities).filter(q => (q || 0) > 0).length;
  }, [soldQuantities]);

  const handleBackRequest = () => {
    if (!onBack) return;
    if (totalSoldDrinks > 0 || photos.length > 0) {
      setShowLeaveConfirm(true);
    } else {
      onBack();
    }
  };

  const handleSubmit = async () => {
    const lines = Object.entries(soldQuantities)
      .filter(([_, qty]) => qty > 0)
      .map(([prodId, qty]) => {
        const prod = barProducts.find(p => p.id === prodId)!;
        return {
          productId: prod.id,
          productName: prod.name,
          location: 'Bar' as const,
          baseQuantity: qty
        };
      });

    if (lines.length === 0) return;

    await onSubmitBarSales({
      serviceDate,
      lines,
      ticketPhotos: photos,
      notes: notes.trim() || undefined
    });

    setSoldQuantities({});
    setPhotos([]);
    setNotes('');
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top Header / Instructions */}
      <div className="bg-charcoal-light/60 border-b border-white/5 p-2 sm:p-3 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                type="button"
                onClick={handleBackRequest}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1 shrink-0 transition-colors mr-1"
                title="Retour à l'accueil"
              >
                <ArrowLeft size={14} />
                <span className="hidden sm:inline">Accueil</span>
              </button>
            )}
            <span className="p-1.5 rounded-xl bg-meat/20 text-meat">
              <Beer size={18} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">Ventes comptoir / Tickets papier</h2>
              <p className="text-xs text-neutral-400">
                Hors commandes de table (les boissons encaissées en salle sont déjà déduites automatiquement)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 px-2.5 py-1.5 rounded-xl text-xs">
              <Calendar size={14} className="text-neutral-400" />
              <input
                type="date"
                value={serviceDate}
                onChange={e => setServiceDate(e.target.value)}
                className="bg-transparent text-white font-mono focus:outline-none"
              />
            </div>

            <div className="relative w-44 sm:w-56">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                type="text"
                placeholder="Rechercher boisson / alias..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-meat"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Ticket Photo Capture section */}
        <TicketPhotoCapture
          photos={photos}
          onAddPhoto={photo => setPhotos(prev => [...prev, photo])}
          onRemovePhoto={idx => setPhotos(prev => prev.filter((_, i) => i !== idx))}
        />

        {/* Drinks List */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
            <span>Boissons du Bar ({filteredDrinks.length})</span>
            <span className="font-mono text-meat font-bold">
              {totalSoldDrinks} bouteille(s) saisie(s)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredDrinks.map(drink => {
              const qty = soldQuantities[drink.id] || 0;
              const hasQty = qty > 0;

              return (
                <div
                  key={drink.id}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    hasQty
                      ? 'bg-meat/10 border-meat/40 shadow-sm'
                      : 'bg-charcoal-light/40 border-white/5'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-white truncate">{drink.name}</h4>
                    </div>

                    {/* Prominent Aliases (e.g. BB, Flg, Castel) for quick recognition on handwritten tickets */}
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="text-[10px] text-neutral-400">Écrit sur ticket:</span>
                      {drink.aliases.map(al => (
                        <span 
                          key={al}
                          className="font-mono text-[11px] font-black bg-white/10 text-meat px-1.5 py-0.2 rounded"
                        >
                          {al}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Fast Stepper Controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={qty <= 0}
                      onClick={() => handleQtyChange(drink.id, qty - 1)}
                      className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 active:bg-white/20 disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center font-bold border border-white/5 active:scale-95"
                    >
                      <Minus size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setNumpadProductId(drink.id);
                        setShowNumpad(true);
                      }}
                      className="min-w-[42px] px-2 h-9 rounded-xl bg-black/60 hover:bg-white/5 border border-white/10 flex items-center justify-center gap-1 font-mono font-bold text-sm text-white"
                      title="Saisir au pavé"
                    >
                      <span>{qty}</span>
                      <Hash size={11} className="text-neutral-500" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQtyChange(drink.id, qty + 1)}
                      className="w-9 h-9 rounded-xl bg-meat/20 hover:bg-meat/30 text-meat flex items-center justify-center font-bold border border-meat/30 active:scale-95"
                    >
                      <Plus size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickAdd(drink.id, 5)}
                      className="px-2 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-mono font-bold border border-white/5 active:scale-95"
                    >
                      +5
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Bar Validation */}
      <div className="bg-neutral-900 border-t border-white/10 p-4 shrink-0 shadow-2xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-neutral-400 font-mono uppercase">Total Ventes Bar du Soir</p>
            <p className="text-base font-bold text-white">
              {totalSoldDrinks} boisson(s) sur {selectedCount} référence(s)
              {photos.length > 0 && (
                <span className="text-xs text-neutral-400 ml-2 font-normal">
                  ({photos.length} photo(s) jointe(s))
                </span>
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={totalSoldDrinks === 0 || isSubmitting}
            onClick={handleSubmit}
            className="px-6 py-3 rounded-xl bg-meat hover:bg-meat-light disabled:opacity-30 disabled:pointer-events-none text-white font-bold text-sm shadow-lg shadow-meat/20 flex items-center justify-center gap-2 active:scale-98 transition-all"
          >
            <Check size={18} />
            <span>{isSubmitting ? 'Enregistrement...' : 'Valider les ventes bar'}</span>
          </button>
        </div>
      </div>

      {/* Virtual Numpad */}
      {showNumpad && numpadProductId && (
        <VirtualNumpad
          title="Bouteilles vendues"
          unitLabel="bouteilles"
          value={soldQuantities[numpadProductId] || 0}
          quickAddPresets={[1, 5, 10, 24]}
          onChange={val => handleQtyChange(numpadProductId, parseInt(val || '0', 10))}
          onConfirm={() => setShowNumpad(false)}
          onCancel={() => setShowNumpad(false)}
        />
      )}

      {/* Unsaved Changes Confirmation Modal */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/10 rounded-3xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Quitter sans valider ?</h3>
            <p className="text-sm text-neutral-400 mb-6">
              Vous avez saisi <strong className="text-white">{totalSoldDrinks} boisson(s)</strong> non enregistrée(s). Si vous quittez maintenant, ces saisies seront perdues.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowLeaveConfirm(false)}
                className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm transition-colors"
              >
                Continuer la saisie
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLeaveConfirm(false);
                  if (onBack) onBack();
                }}
                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition-colors"
              >
                Abandonner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
