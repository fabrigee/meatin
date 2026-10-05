import React, { useState, useEffect } from 'react';
import { RotateCcw, Clock, AlertCircle } from 'lucide-react';
import { StockEvent } from '../../types';

interface UndoBannerProps {
  lastEvent: StockEvent | null;
  currentAuthor: string;
  isManager: boolean;
  onUndo: (event: StockEvent) => void;
}

export const UndoBanner: React.FC<UndoBannerProps> = ({
  lastEvent,
  currentAuthor,
  isManager,
  onUndo
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  useEffect(() => {
    if (!lastEvent || lastEvent.status === 'CANCELLED') {
      setSecondsLeft(0);
      return;
    }

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - lastEvent.timestamp) / 1000);
      const remaining = Math.max(0, 600 - elapsed); // 10 minutes = 600 seconds
      setSecondsLeft(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [lastEvent]);

  if (!lastEvent || lastEvent.status === 'CANCELLED') return null;

  const canUndo = isManager || (secondsLeft > 0 && (lastEvent.author === currentAuthor || currentAuthor === 'Équipe'));

  if (!canUndo && secondsLeft <= 0) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const getEventLabel = (type: string) => {
    switch (type) {
      case 'ARRIVAGE': return 'Réception de marchandises';
      case 'COMPTAGE': return 'Inventaire de stock';
      case 'VENTES_BAR': return 'Ventes du bar';
      case 'INVENTAIRE_OUVERTURE': return "Inventaire d'ouverture";
      default: return 'Saisie de stock';
    }
  };

  return (
    <div className="bg-amber-500/10 border-y border-amber-500/30 px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-amber-200">
      <div className="flex items-center gap-2">
        <Clock size={16} className="text-amber-400 shrink-0 animate-pulse" />
        <div>
          <span className="font-semibold text-white">
            {getEventLabel(lastEvent.type)}
          </span>
          <span className="text-neutral-400 ml-1">
            enregistré par <strong className="text-white">{lastEvent.author}</strong> ({lastEvent.lines.length} produit(s))
          </span>
          {secondsLeft > 0 && (
            <span className="ml-2 font-mono text-[11px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
              Délai d'annulation: {timeFormatted}
            </span>
          )}
        </div>
      </div>

      <button
        onClick={() => onUndo(lastEvent)}
        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold flex items-center gap-1.5 shadow-md shadow-amber-500/10 active:scale-95 transition-all shrink-0"
      >
        <RotateCcw size={14} />
        <span>Annuler cette saisie</span>
      </button>
    </div>
  );
};
