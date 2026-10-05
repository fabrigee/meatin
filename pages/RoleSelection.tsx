import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import GlassCard from '../components/ui/GlassCard';
import { ChefHat, User, TrendingUp, Package } from 'lucide-react';

const RoleSelection: React.FC = () => {
  const { setRole, currentUser, staffList, setCurrentStaffName } = useApp();
  const [selectedPinRole, setSelectedPinRole] = useState<UserRole | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  // Auto-close pin pad if user leaves
  useEffect(() => {
    if (!selectedPinRole) {
      setPin('');
      setError('');
    }
  }, [selectedPinRole]);

  const handleRoleSelect = (roleId: UserRole) => {
    setSelectedPinRole(roleId);
  };

  const handlePinInput = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError('');
      
      if (newPin.length === 4) {
        verifyPin(newPin);
      }
    }
  };

  const verifyPin = (currentPin: string) => {
    // We match the exact staff profile since each staff has a role and a pin
    const matchedStaff = staffList.find(s => s.role === selectedPinRole && s.pin === currentPin && s.active !== false);
    
    // Also allow easy master PIN 0000 for STOCK or demo fallback
    if (matchedStaff || (selectedPinRole === UserRole.STOCK && (currentPin === '0000' || currentPin === '1111' || currentPin === '2222')) || (selectedPinRole === UserRole.MANAGER && currentPin === '9999')) {
      const staffName = matchedStaff ? matchedStaff.name : (currentPin === '1111' ? 'Koffi' : currentPin === '2222' ? 'Afi' : currentPin === '9999' ? 'Fabrice (Gérant)' : 'Responsable Stock');
      setCurrentStaffName(staffName);

      const assignedRole = matchedStaff ? matchedStaff.role : selectedPinRole;
      if (assignedRole === UserRole.MANAGER) {
        window.location.hash = '#dashboard';
      } else if (assignedRole === UserRole.CHEF) {
        window.location.hash = '#kitchen';
      } else if (assignedRole === UserRole.STOCK) {
        window.location.hash = '#stock';
      } else {
        window.location.hash = '#floor';
      }
      setRole(assignedRole);
    } else {
      setError('Code incorrect');
      setTimeout(() => setPin(''), 1000);
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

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
      desc: 'Analytics, Clôture de caisse'
    },
    {
      id: UserRole.STOCK,
      label: 'Stock & Reporting',
      name: 'Tous profils (0000)',
      icon: <Package size={32} className="text-emerald-400" />,
      desc: 'Saisie ventes, achats & mise à jour stocks'
    }
  ];

  if (selectedPinRole) {
    const roleMeta = roles.find(r => r.id === selectedPinRole);
    return (
      <div className="flex min-h-full items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800 via-charcoal to-black">
        <GlassCard className="max-w-sm w-full p-8 flex flex-col items-center">
          <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/5">
                {roleMeta?.icon}
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">Terminal {roleMeta?.label}</h2>
          <p className="text-neutral-400 mb-8">Saisissez votre code PIN</p>

          <div className="flex gap-4 mb-8">
            {[...Array(4)].map((_, i) => (
              <div 
                key={i} 
                className={`w-4 h-4 rounded-full transition-colors ${i < pin.length ? 'bg-meat' : 'bg-neutral-700'}`}
              />
            ))}
          </div>

          {error && <p className="text-red-400 text-sm mb-4 animate-pulse">{error}</p>}

          <div className="grid grid-cols-3 gap-4 w-full">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button 
                key={num}
                onClick={() => handlePinInput(String(num))}
                className="w-full aspect-square rounded-xl bg-white/5 hover:bg-white/10 active:bg-white/20 text-white text-2xl font-semibold flex items-center justify-center transition-colors"
              >
                {num}
              </button>
            ))}
            <button 
              onClick={() => setSelectedPinRole(null)}
              className="w-full aspect-square rounded-xl text-neutral-400 hover:text-white flex items-center justify-center transition-colors font-medium text-sm"
            >
              Annuler
            </button>
            <button 
              onClick={() => handlePinInput('0')}
              className="w-full aspect-square rounded-xl bg-white/5 hover:bg-white/10 active:bg-white/20 text-white text-2xl font-semibold flex items-center justify-center transition-colors"
            >
              0
            </button>
            <button 
              onClick={handleDelete}
              className="w-full aspect-square rounded-xl text-neutral-400 hover:text-white flex items-center justify-center transition-colors text-sm font-medium"
            >
              Effacer
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="flex min-h-full items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800 via-charcoal to-black">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">Meat'in OS</h1>
          <p className="text-neutral-400">Veuillez sélectionner votre terminal</p>
          
          {!currentUser ? (
              <p className="text-meat mt-4 text-sm font-medium animate-pulse">Connexion au serveur...</p>
          ) : (
              <p className="text-green-500 mt-4 text-sm font-medium">Terminal Prêt</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {roles.map((r) => (
            <GlassCard 
              key={r.id} 
              hoverEffect 
              onClick={() => handleRoleSelect(r.id)}
              className={`p-6 flex flex-col items-center text-center gap-4 group transition-all duration-300 ${!currentUser ? 'opacity-50 cursor-wait grayscale' : 'hover:scale-105 cursor-pointer'}`}
            >
              <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors border border-white/5">
                {r.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">{r.label}</h3>
                <p className="text-sm text-meat font-medium mt-0.5">{r.name}</p>
                <p className="text-xs text-neutral-400 mt-2 line-clamp-2">{r.desc}</p>
              </div>
              <div className="mt-auto pt-2">
                <span className="text-xs font-mono text-neutral-500 group-hover:text-neutral-300">Tap to login</span>
              </div>
            </GlassCard>
          ))}
        </div>
        
        <div className="mt-12 text-center">
           <p className="text-xs text-neutral-600 font-mono">System Status: ONLINE • Firebase Sync: ACTIVE • v2.0.5</p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;