import React, { useState, useEffect, useMemo } from 'react';
import { StockProduct, StockLocation } from '../../types';
import { STOCK_LOCATIONS } from '../../stockConstants';
import { DoubleStepper } from './DoubleStepper';
import { VirtualNumpad } from './VirtualNumpad';
import { ClipboardCheck, Check, Clock, EyeOff, Sparkles, Filter, ArrowLeft } from 'lucide-react';
import { getProductMonogram } from '../../utils/stockEngine';

interface BlindCountViewProps {
  products: StockProduct[];
  isOpeningInventory?: boolean;
  onSubmitCount: (data: {
    countType: 'DAILY' | 'WEEKLY' | 'OPENING';
    durationSeconds: number;
    lines: Array<{
      productId: string;
      productName: string;
      location: StockLocation;
      baseQuantity: number;
      countedQty: number;
    }>;
  }) => Promise<void>;
  isSubmitting: boolean;
  onBack?: () => void;
}

export const BlindCountView: React.FC<BlindCountViewProps> = ({
  products,
  isOpeningInventory = false,
  onSubmitCount,
  isSubmitting,
  onBack
}) => {
  // Mode: Daily (10-15 key products) vs Weekly (all products by location)
  const [countMode, setCountMode] = useState<'DAILY' | 'WEEKLY'>(isOpeningInventory ? 'WEEKLY' : 'DAILY');
  const [selectedLocation, setSelectedLocation] = useState<StockLocation>('Bar');

  // Counted values: productId -> { packages: number, loose: number }
  const [countedValues, setCountedValues] = useState<Record<string, { packages: number; loose: number }>>({});
  
  // Timer to measure time taken (success metric: < 3 min)
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showNumpad, setShowNumpad] = useState(false);
  const [numpadTarget, setNumpadTarget] = useState<{ productId: string; field: 'packages' | 'loose' } | null>(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Products to display
  const itemsToCount = useMemo(() => {
    if (countMode === 'DAILY') {
      // 10 to 15 key products directly, no complex navigation!
      return products.filter(p => p.isKeyProduct && p.active);
    } else {
      // Weekly: all products for current location
      return products.filter(p => p.location === selectedLocation && p.active);
    }
  }, [products, countMode, selectedLocation]);

  const handlePackagesChange = (productId: string, val: number) => {
    setCountedValues(prev => ({
      ...prev,
      [productId]: {
        packages: val,
        loose: prev[productId]?.loose || 0
      }
    }));
  };

  const handleLooseChange = (productId: string, val: number) => {
    setCountedValues(prev => ({
      ...prev,
      [productId]: {
        packages: prev[productId]?.packages || 0,
        loose: val
      }
    }));
  };

  // Progress count
  const filledCount = useMemo(() => {
    return itemsToCount.filter(p => {
      const val = countedValues[p.id];
      return val && (val.packages > 0 || val.loose > 0);
    }).length;
  }, [itemsToCount, countedValues]);

  const handleBackRequest = () => {
    if (!onBack) return;
    if (filledCount > 0) {
      setShowLeaveConfirm(true);
    } else {
      onBack();
    }
  };

  const handleSubmit = async () => {
    const lines = itemsToCount.map(p => {
      const val = countedValues[p.id] || { packages: 0, loose: 0 };
      const factor = p.packageUnit?.factor || 1;
      const totalCounted = (val.packages * factor) + val.loose;
      return {
        productId: p.id,
        productName: p.name,
        location: p.location,
        baseQuantity: totalCounted,
        countedQty: totalCounted
      };
    });

    await onSubmitCount({
      countType: isOpeningInventory ? 'OPENING' : countMode,
      durationSeconds: elapsedSeconds,
      lines
    });
  };

  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isUnder3Min = elapsedSeconds < 180;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top Banner / Mode Toggle & Stopwatch */}
      <div className="bg-charcoal-light/60 border-b border-white/5 p-2 sm:p-3 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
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
            <span className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400">
              <EyeOff size={18} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                {isOpeningInventory ? "Inventaire d'ouverture" : "Inventaire à l'aveugle"}
                <span className="text-[10px] font-mono bg-white/10 text-neutral-300 px-2 py-0.5 rounded-full">
                  Stock masqué
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                {isOpeningInventory
                  ? "Fixe la référence zéro du stock"
                  : "Le stock théorique reste masqué pour assurer un pointage neutre et fidèle"}
              </p>
            </div>
          </div>

          {/* Stopwatch (< 3 min target) */}
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 font-mono text-xs ${
              isUnder3Min 
                ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}>
              <Clock size={14} />
              <span>Chrono: <strong>{timeFormatted}</strong></span>
              <span className="text-[10px] text-neutral-500">(Objectif &lt; 3m)</span>
            </div>

            {!isOpeningInventory && (
              <div className="flex bg-black/40 border border-white/10 p-0.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => setCountMode('DAILY')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    countMode === 'DAILY'
                      ? 'bg-meat text-white'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Quotidien (Clés)
                </button>
                <button
                  type="button"
                  onClick={() => setCountMode('WEEKLY')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    countMode === 'WEEKLY'
                      ? 'bg-meat text-white'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Hebdo (Complet)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Weekly Location selector if in Weekly mode */}
        {countMode === 'WEEKLY' && (
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none pt-1">
            {STOCK_LOCATIONS.map(loc => (
              <button
                key={loc}
                onClick={() => setSelectedLocation(loc)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedLocation === loc
                    ? 'bg-white text-black'
                    : 'bg-white/5 text-neutral-400 hover:bg-white/10'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        )}

        {/* Progress feedback */}
        <div className="flex items-center justify-between text-xs text-neutral-400 mt-2">
          <span>
            {countMode === 'DAILY' 
              ? `Pointage des ${itemsToCount.length} produits clés du restaurant`
              : `Tous les produits (${selectedLocation})`
            }
          </span>
          <span className="font-mono text-neutral-300">
            {filledCount} / {itemsToCount.length} saisis
          </span>
        </div>
      </div>

      {/* Products list with Steppers */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {itemsToCount.map((product) => {
          const val = countedValues[product.id] || { packages: 0, loose: 0 };
          const factor = product.packageUnit?.factor || 1;
          const totalCounted = (val.packages * factor) + val.loose;
          const hasCount = (val.packages > 0 || val.loose > 0);

          return (
            <div
              key={product.id}
              className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
                hasCount
                  ? 'bg-neutral-900/95 border-amber-500/40 shadow-sm'
                  : 'bg-neutral-900/60 border-white/10'
              }`}
            >
              {/* Product Header: Monogram + Name + Clé + Subtitle */}
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Monogram in Red Square */}
                  <div className="w-11 h-11 rounded-xl bg-meat text-white font-black text-base flex items-center justify-center shrink-0 shadow-md shadow-meat/20 select-none">
                    {getProductMonogram(product.name)}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-sm sm:text-base text-white tracking-tight truncate">
                        {product.name}
                      </h3>
                      {product.isKeyProduct && (
                        <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded shrink-0">
                          Clé
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-neutral-400 bg-white/5 px-1.5 py-0.5 rounded">
                        {product.location}
                      </span>
                    </div>
                    <div className="text-xs text-neutral-400 mt-0.5 truncate">
                      <span>{product.baseUnit}</span>
                      {product.packageUnit && (
                        <span> · {product.packageUnit.factor > 1 ? `casier de ${product.packageUnit.factor}` : product.packageUnit.name}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-neutral-500 uppercase font-mono block">Pointé</span>
                  <span className="text-sm font-bold text-white font-mono">
                    {totalCounted} {product.baseUnit}(s)
                  </span>
                </div>
              </div>

              {/* Side-by-side Casier & Bouteille Stepper */}
              <DoubleStepper
                baseUnit={product.baseUnit}
                packageUnit={product.packageUnit}
                packages={val.packages}
                loose={val.loose}
                onPackagesChange={v => handlePackagesChange(product.id, v)}
                onLooseChange={v => handleLooseChange(product.id, v)}
                onOpenNumpad={field => {
                  setNumpadTarget({ productId: product.id, field });
                  setShowNumpad(true);
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Bottom Validation Bar */}
      <div className="bg-neutral-900 border-t border-white/10 p-4 shrink-0 shadow-2xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <ClipboardCheck size={18} />
            </span>
            <div>
              <p className="text-xs text-neutral-400 font-mono uppercase">Fin de l'inventaire</p>
              <p className="font-bold text-white text-sm">
                {filledCount} produit(s) renseigné(s) sur {itemsToCount.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-98 transition-all"
          >
            <Check size={18} />
            <span>{isSubmitting ? 'Calcul des écarts...' : 'Valider & Recaler le stock'}</span>
          </button>
        </div>
      </div>

      {/* Virtual Numpad */}
      {showNumpad && numpadTarget && (
        <VirtualNumpad
          title={
            numpadTarget.field === 'packages'
              ? `Nombre de casiers (${products.find(p => p.id === numpadTarget.productId)?.name || ''})`
              : `Quantité comptée (${products.find(p => p.id === numpadTarget.productId)?.name || ''})`
          }
          unitLabel={
            numpadTarget.field === 'packages'
              ? 'casiers'
              : (products.find(p => p.id === numpadTarget.productId)?.baseUnit || 'unités')
          }
          value={
            numpadTarget.field === 'packages'
              ? (countedValues[numpadTarget.productId]?.packages || 0)
              : (countedValues[numpadTarget.productId]?.loose || 0)
          }
          quickAddPresets={
            numpadTarget.field === 'packages'
              ? [1, 2, 5, 10]
              : [1, 5, 12, 24]
          }
          onChange={val => {
            if (numpadTarget.field === 'packages') {
              handlePackagesChange(numpadTarget.productId, parseInt(val || '0', 10));
            } else {
              handleLooseChange(numpadTarget.productId, parseInt(val || '0', 10));
            }
          }}
          onConfirm={() => setShowNumpad(false)}
          onCancel={() => setShowNumpad(false)}
        />
      )}

      {/* Unsaved Changes Confirmation Modal */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/10 rounded-3xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Quitter sans valider l'inventaire ?</h3>
            <p className="text-sm text-neutral-400 mb-6">
              Vous avez pointé <strong className="text-white">{filledCount} produit(s)</strong>. Si vous quittez maintenant, ces saisies seront perdues.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowLeaveConfirm(false)}
                className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm transition-colors"
              >
                Continuer l'inventaire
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
