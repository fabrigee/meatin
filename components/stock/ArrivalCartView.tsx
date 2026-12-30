import React, { useState, useMemo } from 'react';
import { StockProduct, StockLocation, PackageUnit } from '../../types';
import { STOCK_LOCATIONS } from '../../stockConstants';
import { DoubleStepper } from './DoubleStepper';
import { VirtualNumpad } from './VirtualNumpad';
import { ShoppingCart, Check, Trash2, Hash, AlertCircle, Search, ArrowLeft } from 'lucide-react';
import { CURRENCY } from '../../constants';
import { getProductMonogram } from '../../utils/stockEngine';

interface ArrivalCartViewProps {
  products: StockProduct[];
  onSubmitArrival: (data: {
    lines: Array<{
      productId: string;
      productName: string;
      location: StockLocation;
      baseQuantity: number;
      packageCount?: number;
    }>;
    totalAmountFCFA?: number;
    notes?: string;
  }) => Promise<void>;
  isSubmitting: boolean;
  onBack?: () => void;
}

export const ArrivalCartView: React.FC<ArrivalCartViewProps> = ({
  products,
  onSubmitArrival,
  isSubmitting,
  onBack
}) => {
  const [selectedLocation, setSelectedLocation] = useState<StockLocation>('Bar');
  const [search, setSearch] = useState('');
  
  // Quantities in arrival cart: productId -> { packages: number, loose: number }
  const [cartQuantities, setCartQuantities] = useState<Record<string, { packages: number; loose: number }>>({});
  
  // Total FCFA amount (optional)
  const [totalAmountFCFA, setTotalAmountFCFA] = useState<number | ''>('');
  const [showNumpad, setShowNumpad] = useState(false);
  const [numpadTarget, setNumpadTarget] = useState<'totalAmount' | { productId: string; field: 'packages' | 'loose' }>('totalAmount');
  const [notes, setNotes] = useState('');
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  // Filter products by location & search
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchLoc = p.location === selectedLocation;
      const matchSearch = search.trim() === '' || 
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.aliases.some(a => a.toLowerCase().includes(search.toLowerCase()));
      return matchLoc && matchSearch && p.active;
    });
  }, [products, selectedLocation, search]);

  // Count items currently in cart
  const cartLines = useMemo(() => {
    const lines: Array<{
      product: StockProduct;
      packages: number;
      loose: number;
      totalBaseQty: number;
    }> = [];

    Object.entries(cartQuantities).forEach(([prodId, qty]) => {
      const product = products.find(p => p.id === prodId);
      if (!product) return;
      const factor = product.packageUnit?.factor || 1;
      const totalBaseQty = (qty.packages * factor) + qty.loose;
      if (totalBaseQty > 0) {
        lines.push({
          product,
          packages: qty.packages,
          loose: qty.loose,
          totalBaseQty
        });
      }
    });

    return lines;
  }, [cartQuantities, products]);

  const hasUnsavedChanges = cartLines.length > 0 || (typeof totalAmountFCFA === 'number' && totalAmountFCFA > 0);

  const handleBackRequest = () => {
    if (!onBack) return;
    if (hasUnsavedChanges) {
      setShowLeaveConfirm(true);
    } else {
      onBack();
    }
  };

  const handlePackagesChange = (productId: string, val: number) => {
    setCartQuantities(prev => ({
      ...prev,
      [productId]: {
        packages: val,
        loose: prev[productId]?.loose || 0
      }
    }));
  };

  const handleLooseChange = (productId: string, val: number) => {
    setCartQuantities(prev => ({
      ...prev,
      [productId]: {
        packages: prev[productId]?.packages || 0,
        loose: val
      }
    }));
  };

  const handleClearCart = () => {
    setCartQuantities({});
    setTotalAmountFCFA('');
    setNotes('');
  };

  const handleSubmit = async () => {
    if (cartLines.length === 0) return;

    const payload = {
      lines: cartLines.map(c => ({
        productId: c.product.id,
        productName: c.product.name,
        location: c.product.location,
        baseQuantity: c.totalBaseQty,
        packageCount: c.packages > 0 ? c.packages : undefined
      })),
      totalAmountFCFA: typeof totalAmountFCFA === 'number' && totalAmountFCFA > 0 ? totalAmountFCFA : undefined,
      notes: notes.trim() || undefined
    };

    await onSubmitArrival(payload);
    handleClearCart();
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Location Selector Tabs & Search Bar (Stacked on mobile so categories are never cut off) */}
      <div className="bg-charcoal-light/60 border-b border-white/5 p-2.5 sm:p-3 shrink-0 space-y-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 w-full md:w-auto">
            {onBack && (
              <button
                type="button"
                onClick={handleBackRequest}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1 shrink-0 transition-colors mr-1"
                title="Retour à l'accueil"
              >
                <ArrowLeft size={14} />
                <span>Accueil</span>
              </button>
            )}
            {STOCK_LOCATIONS.map(loc => (
              <button
                key={loc}
                onClick={() => setSelectedLocation(loc)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                  selectedLocation === loc
                    ? 'bg-meat text-white shadow-md shadow-meat/20'
                    : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-60 shrink-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              placeholder="Filtrer un produit ou alias..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-meat"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-neutral-400">
          <span>{filteredProducts.length} produit(s) dans <strong>{selectedLocation}</strong></span>
          {cartLines.length > 0 && (
            <span className="text-meat font-semibold">
              Réception en cours : {cartLines.length} produit(s) sélectionné(s)
            </span>
          )}
        </div>
      </div>

      {/* Main Products List with Tactile Steppers */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredProducts.map(product => {
          const currentQty = cartQuantities[product.id] || { packages: 0, loose: 0 };
          const isSelected = (currentQty.packages > 0 || currentQty.loose > 0);

          return (
            <div
              key={product.id}
              className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
                isSelected
                  ? 'bg-neutral-900/95 border-meat/50 shadow-md shadow-meat/10'
                  : 'bg-neutral-900/60 border-white/10 hover:border-white/20'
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
                    </div>
                    <div className="text-xs text-neutral-400 mt-0.5 truncate">
                      <span>{product.baseUnit}</span>
                      {product.packageUnit && (
                        <span> · {product.packageUnit.factor > 1 ? `casier de ${product.packageUnit.factor}` : product.packageUnit.name}</span>
                      )}
                      {product.aliases.length > 0 && (
                        <span className="text-neutral-500 text-[11px] ml-1.5 hidden sm:inline">
                          ({product.aliases.join(', ')})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <button
                    type="button"
                    onClick={() => {
                      handlePackagesChange(product.id, 0);
                      handleLooseChange(product.id, 0);
                    }}
                    className="p-2 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-white/5 transition-colors shrink-0"
                    title="Remettre à zéro"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              {/* Side-by-side Casier & Bouteille Stepper */}
              <DoubleStepper
                baseUnit={product.baseUnit}
                packageUnit={product.packageUnit}
                packages={currentQty.packages}
                loose={currentQty.loose}
                onPackagesChange={val => handlePackagesChange(product.id, val)}
                onLooseChange={val => handleLooseChange(product.id, val)}
                onOpenNumpad={field => {
                  setNumpadTarget({ productId: product.id, field });
                  setShowNumpad(true);
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Cart Summary & Validation Drawer at Bottom */}
      <div className="bg-neutral-900 border-t border-white/10 p-4 shrink-0 shadow-2xl">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-4">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-meat/20 text-meat flex items-center justify-center font-bold">
                <ShoppingCart size={18} />
              </span>
              <div>
                <p className="text-xs text-neutral-400 font-mono uppercase">Réception à enregistrer</p>
                <p className="font-bold text-white text-sm">
                  {cartLines.length} produit(s) sélectionné(s)
                </p>
              </div>
            </div>

            {/* Optional Total Amount in FCFA via Integrated Numpad */}
            <button
              type="button"
              onClick={() => {
                setNumpadTarget('totalAmount');
                setShowNumpad(true);
              }}
              className="px-3 py-2 rounded-xl bg-black/60 border border-white/10 hover:border-meat text-left flex items-center gap-2 transition-colors"
            >
              <div>
                <span className="text-[10px] text-neutral-400 block font-mono">Montant payé (FCFA)</span>
                <span className="text-xs font-bold text-white font-mono">
                  {totalAmountFCFA ? `${Number(totalAmountFCFA).toLocaleString()} ${CURRENCY}` : 'Non spécifié (Optionnel)'}
                </span>
              </div>
              <Hash size={14} className="text-neutral-500" />
            </button>
          </div>

          <div className="w-full sm:w-auto flex items-center gap-2">
            {cartLines.length > 0 && (
              <button
                type="button"
                onClick={handleClearCart}
                className="px-3 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 text-xs font-semibold"
              >
                Vider
              </button>
            )}

            <button
              type="button"
              disabled={cartLines.length === 0 || isSubmitting}
              onClick={handleSubmit}
              className="flex-1 sm:flex-initial px-6 py-3 rounded-xl bg-meat hover:bg-meat-light disabled:opacity-30 disabled:pointer-events-none text-white font-bold text-sm shadow-lg shadow-meat/20 flex items-center justify-center gap-2 active:scale-98 transition-all"
            >
              <Check size={18} />
              <span>{isSubmitting ? 'Enregistrement...' : 'Valider la réception'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Integrated Numpad Modal */}
      {showNumpad && (
        <VirtualNumpad
          title={
            numpadTarget === 'totalAmount'
              ? 'Montant total payé (FCFA)'
              : numpadTarget.field === 'packages'
                ? `Nombre de casiers (${products.find(p => p.id === numpadTarget.productId)?.name || ''})`
                : `Quantité en unités (${products.find(p => p.id === numpadTarget.productId)?.name || ''})`
          }
          unitLabel={
            numpadTarget === 'totalAmount'
              ? CURRENCY
              : numpadTarget.field === 'packages'
                ? 'casiers'
                : (products.find(p => p.id === numpadTarget.productId)?.baseUnit || 'unités')
          }
          value={
            numpadTarget === 'totalAmount' 
              ? (totalAmountFCFA || '') 
              : numpadTarget.field === 'packages'
                ? (cartQuantities[numpadTarget.productId]?.packages || 0)
                : (cartQuantities[numpadTarget.productId]?.loose || 0)
          }
          quickAddPresets={
            numpadTarget === 'totalAmount'
              ? [1000, 5000, 10000, 50000]
              : numpadTarget.field === 'packages'
                ? [1, 2, 5, 10]
                : [1, 5, 12, 24]
          }
          onChange={val => {
            if (numpadTarget === 'totalAmount') {
              setTotalAmountFCFA(val === '' ? '' : parseInt(val, 10));
            } else if (numpadTarget.field === 'packages') {
              handlePackagesChange(numpadTarget.productId, parseInt(val || '0', 10));
            } else {
              handleLooseChange(numpadTarget.productId, parseInt(val || '0', 10));
            }
          }}
          onConfirm={() => setShowNumpad(false)}
          onCancel={() => setShowNumpad(false)}
        />
      )}

      {/* Unsaved Reception Confirmation Modal */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-neutral-900 border border-amber-500/30 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                <AlertCircle size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Réception non validée</h3>
                <p className="text-xs text-neutral-300 mt-1">
                  Vous avez saisi <strong>{cartLines.length} produit(s)</strong> qui n'ont pas encore été enregistrés. Si vous quittez cet écran, ces quantités seront perdues.
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowLeaveConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold"
              >
                Continuer la saisie
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLeaveConfirm(false);
                  handleClearCart();
                  if (onBack) onBack();
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
              >
                Quitter et perdre
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
