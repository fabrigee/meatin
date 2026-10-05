import React from 'react';
import { Delete, Check, X } from 'lucide-react';

interface VirtualNumpadProps {
  value: string | number;
  onChange: (val: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  unitLabel?: string;
  quickAddPresets?: number[];
}

export const VirtualNumpad: React.FC<VirtualNumpadProps> = ({
  value,
  onChange,
  onConfirm,
  onCancel,
  title = 'Saisie numérique',
  unitLabel = '',
  quickAddPresets = [500, 1000, 5000, 10000]
}) => {
  const currentStr = String(value === '' || value === 0 ? '' : value);

  const handleDigit = (digit: string) => {
    // Avoid double leading zeros
    if (currentStr === '0' && digit === '0') return;
    if (currentStr === '0') {
      onChange(digit);
    } else {
      onChange(currentStr + digit);
    }
  };

  const handleDelete = () => {
    if (currentStr.length <= 1) {
      onChange('');
    } else {
      onChange(currentStr.slice(0, -1));
    }
  };

  const handleClear = () => {
    onChange('');
  };

  const handleQuickAdd = (amount: number) => {
    const currentNum = parseInt(currentStr || '0', 10);
    onChange(String(currentNum + amount));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="w-full sm:max-w-md bg-neutral-900 border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl flex flex-col gap-4"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">{title}</h3>
            <p className="text-xs text-neutral-400">Aucun clavier système nécessaire</p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Display Screen */}
        <div className="bg-black/60 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono text-neutral-400">Valeur saisie</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white font-mono tracking-tight">
                {currentStr === '' ? '0' : Number(currentStr).toLocaleString()}
              </span>
              {unitLabel && (
                <span className="text-sm font-semibold text-meat">{unitLabel}</span>
              )}
            </div>
          </div>
          {currentStr !== '' && (
            <button
              onClick={handleClear}
              className="text-xs text-neutral-400 hover:text-red-400 px-2 py-1 rounded-lg bg-white/5 transition-colors"
            >
              Effacer
            </button>
          )}
        </div>

        {/* Quick add chips if provided */}
        {quickAddPresets.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[10px] text-neutral-500 font-mono shrink-0 mr-1">+ Rapide:</span>
            {quickAddPresets.map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => handleQuickAdd(preset)}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-xs font-semibold text-neutral-200 transition-colors shrink-0 border border-white/5 active:scale-95"
              >
                +{preset.toLocaleString()}
              </button>
            ))}
          </div>
        )}

        {/* 10-Key Numpad Grid */}
        <div className="grid grid-cols-3 gap-2 text-xl font-bold">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="h-14 rounded-2xl bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-white flex items-center justify-center font-mono border border-white/5 shadow-sm active:scale-95 transition-transform"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={handleDelete}
            className="h-14 rounded-2xl bg-neutral-800 hover:bg-red-500/20 active:bg-red-500/30 text-red-400 flex items-center justify-center border border-white/5 active:scale-95 transition-transform"
          >
            <Delete size={22} />
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-14 rounded-2xl bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-white flex items-center justify-center font-mono border border-white/5 active:scale-95 transition-transform"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handleDigit('00')}
            className="h-14 rounded-2xl bg-neutral-800 hover:bg-neutral-700 active:bg-neutral-600 text-white flex items-center justify-center font-mono text-base border border-white/5 active:scale-95 transition-transform"
          >
            00
          </button>
        </div>

        {/* Validation Bar */}
        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-neutral-300 font-semibold text-sm transition-colors"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-[2] py-3.5 rounded-2xl bg-meat hover:bg-meat-light text-white font-bold text-sm shadow-lg shadow-meat/20 flex items-center justify-center gap-2 active:scale-98 transition-all"
          >
            <Check size={18} />
            <span>Valider la valeur</span>
          </button>
        </div>
      </div>
    </div>
  );
};
