import React from 'react';
import AdminPanel from '../components/AdminPanel';
import { ArrowLeft, LayoutDashboard, LayoutGrid } from 'lucide-react';

const AdminPage: React.FC = () => {
  const handleBackToDashboard = () => {
    window.location.hash = '#dashboard';
  };

  return (
    <div className="p-4 md:p-6 pb-24 overflow-hidden flex flex-col h-full max-w-7xl mx-auto w-full">
      {/* Top Header with Back Navigation to Manager Home */}
      <div className="shrink-0 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBackToDashboard}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 text-white flex items-center justify-center border border-white/10 transition-all active:scale-95 shrink-0 shadow-sm"
            title="Retour au Tableau de bord du gérant"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">Administration</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30">
                Gérant
              </span>
            </div>
            <p className="text-neutral-400 text-xs md:text-sm">Gérez votre carte, le personnel et le plan de salle.</p>
          </div>
        </div>

        {/* Quick Shortcut Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleBackToDashboard}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-meat/20 hover:bg-meat/30 text-meat-light hover:text-white border border-meat/30 text-xs font-semibold transition-all active:scale-95"
          >
            <LayoutDashboard size={15} />
            <span>Tableau de bord</span>
          </button>
          <button
            type="button"
            onClick={() => window.location.hash = '#floor'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 text-xs font-medium transition-all active:scale-95"
          >
            <LayoutGrid size={15} />
            <span>Plan de salle</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 bg-transparent rounded-xl overflow-hidden flex flex-col">
        <AdminPanel />
      </div>
    </div>
  );
};

export default AdminPage;
