import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, Trash2, Plus } from 'lucide-react';

interface TicketPhotoCaptureProps {
  photos: string[];
  onAddPhoto: (dataUrl: string) => void;
  onRemovePhoto: (index: number) => void;
}

export const TicketPhotoCapture: React.FC<TicketPhotoCaptureProps> = ({
  photos,
  onAddPhoto,
  onRemovePhoto
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onAddPhoto(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    });

    // Reset input so same file can be re-selected if needed
    e.target.value = '';
  };

  return (
    <div className="bg-black/40 border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <Camera size={14} className="text-meat" />
            <span>Photos des tickets (Lots de 6 à 10 tickets)</span>
          </h4>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Photographie la pile de tickets manuscrits du soir pour archivage & futur OCR
          </p>
        </div>
        <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/10 text-neutral-300">
          {photos.length} photo(s)
        </span>
      </div>

      {/* Hidden file inputs for direct camera or file pick */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="flex-1 py-2.5 px-3 rounded-xl bg-meat/20 hover:bg-meat/30 border border-meat/30 text-white text-xs font-semibold flex items-center justify-center gap-2 active:scale-98 transition-all"
        >
          <Camera size={16} className="text-meat" />
          <span>Prendre photo pile</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 text-xs font-semibold flex items-center justify-center gap-2 active:scale-98 transition-all"
        >
          <ImageIcon size={16} />
          <span>Galerie / Lot</span>
        </button>
      </div>

      {/* Photo Previews */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-2 border-t border-white/5">
          {photos.map((photo, idx) => (
            <div 
              key={idx} 
              className="relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-black/60 group"
            >
              <img 
                src={photo} 
                alt={`Ticket lot ${idx + 1}`} 
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <button
                  type="button"
                  onClick={() => onRemovePhoto(idx)}
                  className="p-1.5 rounded-lg bg-red-500/80 hover:bg-red-500 text-white transition-colors"
                  title="Supprimer la photo"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <span className="absolute bottom-1 left-1 bg-black/80 text-[9px] font-mono text-white px-1 rounded">
                #{idx + 1}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
