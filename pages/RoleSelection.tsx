import React from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import GlassCard from '../components/ui/GlassCard';
import { ChefHat, User, TrendingUp } from 'lucide-react';

const RoleSelection: React.FC = () => {
  const { setRole } = useApp();

  const roles = [
    {
      id: UserRole.WAITER,
      label: 'Service (Salle)',
      name: 'Serveuse',
      icon: <User size={32} className="text-meat-light" />,
      desc: 'Prise de commande, Plan de salle'
    },
    {
      id: UserRole.CHEF,
      label: 'Cuisine (KDS)',
      name: 'Chef(fe)',
      icon: <ChefHat size={32} className="text-amber-500" />,
      desc: 'Gestion des tickets, Écrans de production'
    },
    {
      id: UserRole.MANAGER,
      label: 'Direction',
      name: 'Rachid',
      icon: <TrendingUp size={32} className="text-blue-400" />,
      desc: 'Analytics, Stocks, Clôture'
    }
  ];

  return (
    <div className="flex min-h-full items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800 via-charcoal to-black">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">Meat'in OS</h1>
          <p className="text-neutral-400">Veuillez sélectionner votre terminal</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((r) => (
            <GlassCard 
              key={r.id} 
              hoverEffect 
              onClick={() => setRole(r.id)}
              className="p-8 flex flex-col items-center text-center gap-6 group transition-all duration-300 hover:scale-105"
            >
              <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors border border-white/5">
                {r.icon}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">{r.label}</h3>
                <p className="text-sm text-meat font-medium mt-1">{r.name}</p>
                <p className="text-sm text-neutral-500 mt-2">{r.desc}</p>
              </div>
              <div className="mt-auto pt-4">
                <span className="text-xs font-mono text-neutral-600 group-hover:text-neutral-400">Tap to login</span>
              </div>
            </GlassCard>
          ))}
        </div>
        
        <div className="mt-12 text-center">
           <p className="text-xs text-neutral-600 font-mono">System Status: ONLINE • PGlite Sync: ACTIVE • v2.0.4</p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;