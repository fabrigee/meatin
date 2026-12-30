import React from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { LogOut, LayoutGrid, ChefHat, FileText, Wifi, WifiOff, Settings, Package } from 'lucide-react';
import HapticButton from './ui/HapticButton';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { role, setRole, notifications, currentStaffName, setActiveTableId } = useApp();
  const [online, setOnline] = React.useState(navigator.onLine);
  const [currentHash, setCurrentHash] = React.useState(window.location.hash);

  React.useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    const handleHash = () => setCurrentHash(window.location.hash);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('hashchange', handleHash);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('hashchange', handleHash);
    };
  }, []);

  if (!role) {
    return <main className="h-screen w-full bg-charcoal text-white">{children}</main>;
  }

  // Stock role (dedicated phone) gets full screen standalone view
  if (role === UserRole.STOCK) {
    return (
      <main className="h-screen w-full bg-charcoal text-white overflow-hidden relative">
        {children}
        {/* Floating Notifications */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col gap-2 pointer-events-none z-50 w-full max-w-sm px-4">
          {notifications.map((msg, idx) => (
            <div key={idx} className="animate-slide-up rounded-xl bg-neutral-800/95 backdrop-blur-xl p-3 shadow-2xl border border-white/10 text-white text-center text-xs font-semibold">
              {msg}
            </div>
          ))}
        </div>
      </main>
    );
  }

  const roleBadgeLabel =
    role === UserRole.WAITER
      ? 'Salle'
      : role === UserRole.CHEF
        ? 'Cuisine'
        : role === UserRole.STOCK
          ? 'Stock'
          : 'Direction';

  const staffDisplayName = currentStaffName || (
    role === UserRole.WAITER 
      ? 'Serveuse' 
      : role === UserRole.CHEF 
        ? 'Chef(fe)' 
        : role === UserRole.STOCK 
          ? 'Équipe Stock' 
          : 'Direction'
  );

  const isFloor = currentHash === '#floor' || !currentHash;
  const isKitchen = currentHash === '#kitchen';
  const isStock = currentHash === '#stock';
  const isReports = currentHash === '#dashboard';
  const isAdmin = currentHash === '#admin';

  const navigateTo = (hashTarget: string) => {
    setActiveTableId(null);
    window.location.hash = hashTarget;
  };

  return (
    <div className="flex h-screen w-full flex-col bg-charcoal text-white overflow-hidden">
      {/* Top Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/5 bg-charcoal-light/50 px-4 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-meat text-white font-bold">M</div>
          <span className="text-lg font-semibold tracking-wide hidden sm:block">Meat'in Grill</span>
          <span className="text-xs font-mono text-neutral-500">v2.1</span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className={`flex items-center gap-1.5 text-xs font-medium ${online ? 'text-green-400' : 'text-amber-400'}`}>
            {online ? <Wifi size={14} /> : <WifiOff size={14} />}
            <span className="hidden sm:inline">{online ? 'En ligne' : 'Hors-ligne'}</span>
          </div>
          <div className="h-4 w-px bg-white/10"></div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-300 font-medium">
            <span className="truncate max-w-[120px] sm:max-w-none">{staffDisplayName}</span>
            <span className="text-neutral-500 hidden sm:inline">·</span>
            <span className="text-xs text-neutral-400 hidden sm:inline">{roleBadgeLabel}</span>
          </div>
          <HapticButton variant="ghost" size="sm" onClick={() => { setActiveTableId(null); setRole(null); }}>
            <LogOut size={18} />
          </HapticButton>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        {children}
        
        {/* Floating Notifications */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col gap-2 pointer-events-none z-50 w-full max-w-sm px-4">
          {notifications.map((msg, idx) => (
            <div key={idx} className="animate-slide-up rounded-xl bg-neutral-800/90 backdrop-blur-xl p-4 shadow-2xl border border-white/10 text-white text-center text-sm font-medium">
              {msg}
            </div>
          ))}
        </div>
      </main>

      {/* Bottom Navigation */}
      {role !== UserRole.CHEF && (
        <nav className="h-20 shrink-0 border-t border-white/5 bg-charcoal-light pb-safe">
          <div className={`grid h-full ${role === UserRole.MANAGER ? 'grid-cols-5' : 'grid-cols-4'}`}>
            <button 
               onClick={() => navigateTo('#floor')}
               className={`flex flex-col items-center justify-center gap-1 ${isFloor ? 'text-meat' : 'text-neutral-400 hover:text-white'} transition-colors`}>
              <LayoutGrid size={22} />
              <span className="text-[11px] font-medium">Salle</span>
            </button>
            <button 
               onClick={() => navigateTo('#kitchen')}
               className={`flex flex-col items-center justify-center gap-1 ${isKitchen ? 'text-meat' : 'text-neutral-400 hover:text-white'} transition-colors`}>
              <ChefHat size={22} />
              <span className="text-[11px] font-medium">Cuisine</span>
            </button>
            <button 
               onClick={() => navigateTo('#stock')}
               className={`flex flex-col items-center justify-center gap-1 ${isStock ? 'text-meat' : 'text-neutral-400 hover:text-white'} transition-colors`}>
              <Package size={22} />
              <span className="text-[11px] font-medium">Stock</span>
            </button>
             <button 
               onClick={() => navigateTo('#dashboard')}
               className={`flex flex-col items-center justify-center gap-1 ${isReports ? 'text-meat' : 'text-neutral-400 hover:text-white'} transition-colors`}>
              <FileText size={22} />
              <span className="text-[11px] font-medium">Rapports</span>
            </button>
            {role === UserRole.MANAGER && (
              <button 
                onClick={() => navigateTo('#admin')}
                className={`flex flex-col items-center justify-center gap-1 ${isAdmin ? 'text-meat' : 'text-neutral-400 hover:text-white'} transition-colors`}>
                <Settings size={22} />
                <span className="text-[11px] font-medium">Admin</span>
               </button>
            )}
          </div>
        </nav>
      )}
    </div>
  );
};

export default Layout;