import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { PackageUnit } from '../../types';

interface DoubleStepperProps {
  baseUnit: string;
  packageUnit?: PackageUnit;
  packages: number;
  loose: number;
  onPackagesChange: (val: number) => void;
  onLooseChange: (val: number) => void;
  onOpenNumpad?: (target: 'packages' | 'loose') => void;
  disabled?: boolean;
}

export const DoubleStepper: React.FC<DoubleStepperProps> = ({
  baseUnit,
  packageUnit,
  packages,
  loose,
  onPackagesChange,
  onLooseChange,
  onOpenNumpad,
  disabled = false
}) => {
  const factor = packageUnit?.factor || 1;
  const totalBaseUnits = (packages * factor) + loose;

  // Format package label, e.g. "casier ×12" or "carton ×10" matching the design
  const packageLabel = React.useMemo(() => {
    if (!packageUnit) return '';
    const lowerName = packageUnit.name.toLowerCase();
    const type = lowerName.includes('casier')
      ? 'casier'
      : lowerName.includes('carton')
        ? 'carton'
        : lowerName.includes('sac')
          ? 'sac'
          : packageUnit.name.split(' ')[0].toLowerCase();
    return packageUnit.factor > 1 ? `${type} ×${packageUnit.factor}` : type;
  }, [packageUnit]);

  return (
    <div className="space-y-2">
      {/* Side-by-side Casier and Bouteille Steppers */}
      <div className={`grid ${packageUnit ? 'grid-cols-2' : 'grid-cols-1 max-w-sm mx-auto'} gap-2 sm:gap-3`}>
        {/* Left Box: Package Unit (Casier × 12, etc.) */}
        {packageUnit && (
          <div className="flex items-stretch rounded-xl border border-white/20 bg-neutral-950 overflow-hidden h-14 sm:h-16 shadow-inner focus-within:border-meat/60 transition-colors">
            {/* Minus Button */}
            <button
              type="button"
              disabled={disabled || packages <= 0}
              onClick={() => onPackagesChange(Math.max(0, packages - 1))}
              className="w-11 sm:w-14 flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 disabled:opacity-20 disabled:pointer-events-none transition-colors border-r border-white/15 active:scale-95 shrink-0"
              title="Diminuer d'un casier"
            >
              <Minus size={18} strokeWidth={2.5} />
            </button>

            {/* Center: Large Count & Subtitle */}
            <button
              type="button"
              disabled={disabled}
              onClick={() => onOpenNumpad?.('packages')}
              className="flex-1 flex flex-col items-center justify-center py-1 px-1 bg-black/40 hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer select-none min-w-0"
              title="Cliquer pour saisir au pavé numérique"
            >
              <span className="text-xl sm:text-2xl font-black font-mono text-white leading-none">
                {packages}
              </span>
              <span className="text-[10px] sm:text-xs text-neutral-400 font-medium tracking-tight mt-1 truncate max-w-full text-center">
                {packageLabel}
              </span>
            </button>

            {/* Plus Button */}
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPackagesChange(packages + 1)}
              className="w-11 sm:w-14 flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 disabled:opacity-20 disabled:pointer-events-none transition-colors border-l border-white/15 active:scale-95 shrink-0"
              title="Ajouter un casier"
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>
          </div>
        )}

        {/* Right Box: Base Unit (Bouteille, Kg...) */}
        <div className="flex items-stretch rounded-xl border border-white/20 bg-neutral-950 overflow-hidden h-14 sm:h-16 shadow-inner focus-within:border-meat/60 transition-colors">
          {/* Minus Button */}
          <button
            type="button"
            disabled={disabled || loose <= 0}
            onClick={() => onLooseChange(Math.max(0, loose - 1))}
            className="w-11 sm:w-14 flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 disabled:opacity-20 disabled:pointer-events-none transition-colors border-r border-white/15 active:scale-95 shrink-0"
            title={`Diminuer de 1 ${baseUnit}`}
          >
            <Minus size={18} strokeWidth={2.5} />
          </button>

          {/* Center: Large Count & Subtitle */}
          <button
            type="button"
            disabled={disabled}
            onClick={() => onOpenNumpad?.('loose')}
            className="flex-1 flex flex-col items-center justify-center py-1 px-1 bg-black/40 hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer select-none min-w-0"
            title="Cliquer pour saisir au pavé numérique"
          >
            <span className="text-xl sm:text-2xl font-black font-mono text-white leading-none">
              {loose}
            </span>
            <span className="text-[10px] sm:text-xs text-neutral-400 font-medium tracking-tight mt-1 truncate max-w-full text-center">
              {baseUnit}
            </span>
          </button>

          {/* Plus Button */}
          <button
            type="button"
            disabled={disabled}
            onClick={() => onLooseChange(loose + 1)}
            className="w-11 sm:w-14 flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 disabled:opacity-20 disabled:pointer-events-none transition-colors border-l border-white/15 active:scale-95 shrink-0"
            title={`Ajouter 1 ${baseUnit}`}
          >
            <Plus size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Total calculation indicator if product has packageUnit and non-zero */}
      {packageUnit && (packages > 0 || loose > 0) && (
        <div className="flex items-center justify-between pt-1 px-1 text-[11px] text-neutral-400 font-mono">
          <span>Total en unités :</span>
          <span className="font-bold text-white bg-white/5 px-2 py-0.5 rounded-lg border border-white/10">
            <strong className="text-meat text-xs font-black">{totalBaseUnits}</strong> {baseUnit}(s)
          </span>
        </div>
      )}
    </div>
  );
};
