import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, MenuItem, Staff, Table } from '../types';
import GlassCard from './ui/GlassCard';
import { doc, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import { Plus, Trash2, Save, X, Image as ImageIcon, Utensils, Users, LayoutGrid, Layers } from 'lucide-react';

const AdminPanel: React.FC = () => {
  const { menuItems, staffList, tables } = useApp();
  const [activeTab, setActiveTab] = useState<'plats' | 'formules' | 'staff' | 'tables'>('plats');

  const platsAndDrinks = menuItems.filter(m => m.type !== 'FORMULE');
  const formules = menuItems.filter(m => m.type === 'FORMULE');

  // Menu State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [newMenu, setNewMenu] = useState<Partial<MenuItem>>({ category: 'PLATS', price: 0, isAvailable: true, options: [], type: 'ITEM' });
  const [optionInput, setOptionInput] = useState('');
  const [formuleItemInput, setFormuleItemInput] = useState('');

  // Staff State
  const [newStaff, setNewStaff] = useState<Partial<Staff>>({ role: UserRole.WAITER });
  const [staffError, setStaffError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ type: 'menu' | 'staff' | 'table'; id: string; label: string } | null>(null);

  const openEditor = (type: 'ITEM' | 'FORMULE') => {
    setNewMenu({ category: type === 'FORMULE' ? 'FORMULES' : 'PLATS', price: 0, isAvailable: true, options: [], formuleItems: [], type, image: '' });
    setIsEditorOpen(true);
  };

  const handleAddOption = () => {
    if (optionInput.trim()) {
      setNewMenu({ ...newMenu, options: [...(newMenu.options || []), optionInput.trim()] });
      setOptionInput('');
    }
  };

  const handleAddFormuleItem = () => {
    if (formuleItemInput.trim()) {
      setNewMenu({ ...newMenu, formuleItems: [...(newMenu.formuleItems || []), formuleItemInput.trim()] });
      setFormuleItemInput('');
    }
  };

  const removeOption = (idx: number) => {
    setNewMenu({ ...newMenu, options: newMenu.options?.filter((_, i) => i !== idx) });
  };
  const removeFormuleItem = (idx: number) => {
    setNewMenu({ ...newMenu, formuleItems: newMenu.formuleItems?.filter((_, i) => i !== idx) });
  };

  const handleSaveMenu = async () => {
    if (!newMenu.name || !newMenu.price) return;
    const id = Date.now().toString();
    try {
      await setDoc(doc(db, 'menu_items', id), {
        name: newMenu.name,
        price: Number(newMenu.price),
        category: newMenu.category,
        description: newMenu.description || '',
        image: newMenu.image || `https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80`,
        isAvailable: true,
        stockCount: 100,
        type: newMenu.type,
        options: newMenu.options || [],
        formuleItems: newMenu.formuleItems || []
      });
      setIsEditorOpen(false);
    } catch (e) { console.error(e); }
  };

  const handleAddStaff = async () => {
    if (!newStaff.name || !newStaff.pin || newStaff.pin.length !== 4) {
      setStaffError("Veuillez saisir un nom et un code PIN à 4 chiffres.");
      return;
    }
    setStaffError(null);
    const id = "staff-" + Date.now().toString();
    try {
      await setDoc(doc(db, 'staff', id), {
        name: newStaff.name,
        pin: newStaff.pin,
        role: newStaff.role
      });
      setNewStaff({ role: UserRole.WAITER });
    } catch (e) { console.error(e); }
  };

  const confirmDeleteAction = async () => {
    if (!pendingDelete) return;
    try {
      if (pendingDelete.type === 'menu') {
        await deleteDoc(doc(db, 'menu_items', pendingDelete.id));
      } else if (pendingDelete.type === 'staff') {
        await deleteDoc(doc(db, 'staff', pendingDelete.id));
      } else if (pendingDelete.type === 'table') {
        await deleteDoc(doc(db, 'tables', pendingDelete.id));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setPendingDelete(null);
    }
  };

  const handleAddTable = async () => {
    const highestId = tables.reduce((acc, t) => Math.max(acc, t.id), 0);
    const newId = highestId + 1;
    try {
      await setDoc(doc(db, 'tables', String(newId)), {
        id: newId,
        seats: 4,
        status: 'AVAILABLE',
        currentOrderId: ''
      });
    } catch (e) { console.error(e); }
  };

  return (
    <div className="flex flex-col md:flex-row h-full gap-4 md:gap-6 relative">
      {/* Mobile Top Segmented Tab Bar */}
      <div className="md:hidden flex gap-1.5 overflow-x-auto scrollbar-none bg-white/5 p-1.5 rounded-xl border border-white/10 shrink-0">
        <button onClick={() => setActiveTab('plats')} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${activeTab === 'plats' ? 'bg-meat text-white' : 'text-neutral-400 hover:text-white'}`}>
          <Utensils size={14} /> <span>Plats & Boissons</span>
        </button>
        <button onClick={() => setActiveTab('formules')} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${activeTab === 'formules' ? 'bg-meat text-white' : 'text-neutral-400 hover:text-white'}`}>
          <Layers size={14} /> <span>Formules</span>
        </button>
        <button onClick={() => setActiveTab('staff')} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${activeTab === 'staff' ? 'bg-blue-500 text-white' : 'text-neutral-400 hover:text-white'}`}>
          <Users size={14} /> <span>Personnel</span>
        </button>
        <button onClick={() => setActiveTab('tables')} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${activeTab === 'tables' ? 'bg-amber-500 text-white' : 'text-neutral-400 hover:text-white'}`}>
          <LayoutGrid size={14} /> <span>Salle</span>
        </button>
      </div>

      {/* Desktop Sidebar */}
      <GlassCard className="hidden md:flex w-64 shrink-0 flex-col p-4 gap-2 h-max">
        <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2 px-2">Menu</h3>
        <button onClick={() => setActiveTab('plats')} className={`flex items-center justify-start gap-2 p-3 rounded-lg transition-colors ${activeTab === 'plats' ? 'bg-meat text-white font-bold' : 'text-neutral-400 hover:bg-white/5 hover:text-white'}`}>
           <Utensils size={18} /> <span>Plats & Boissons</span>
        </button>
        <button onClick={() => setActiveTab('formules')} className={`flex items-center justify-start gap-2 p-3 rounded-lg transition-colors ${activeTab === 'formules' ? 'bg-meat text-white font-bold' : 'text-neutral-400 hover:bg-white/5 hover:text-white'}`}>
           <Layers size={18} /> <span>Formules & Menus</span>
        </button>
        
        <div className="mt-6 mb-2 px-2 h-px bg-white/10" />
        <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2 px-2">Restaurant</h3>

        <button onClick={() => setActiveTab('staff')} className={`flex items-center justify-start gap-2 p-3 rounded-lg transition-colors ${activeTab === 'staff' ? 'bg-blue-500 text-white font-bold' : 'text-neutral-400 hover:bg-white/5 hover:text-white'}`}>
           <Users size={18} /> <span>Personnel</span>
        </button>
        <button onClick={() => setActiveTab('tables')} className={`flex items-center justify-start gap-2 p-3 rounded-lg transition-colors ${activeTab === 'tables' ? 'bg-amber-500 text-white font-bold' : 'text-neutral-400 hover:bg-white/5 hover:text-white'}`}>
           <LayoutGrid size={18} /> <span>Plan de Salle</span>
        </button>
      </GlassCard>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden relative h-full min-h-0">
         
         {activeTab === 'plats' && (
           <div className="space-y-4 md:space-y-6 animate-fade-in pr-2 md:pr-4 pb-4 h-full">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/5 p-4 rounded-xl border border-white/5 gap-4">
                <div>
                  <h3 className="font-bold text-lg">Plats et Boissons</h3>
                  <p className="text-xs text-neutral-400">Gérez votre carte. Ajoutez des options (garnitures, cuisson) pour vos plats.</p>
                </div>
                <button onClick={() => openEditor('ITEM')} className="flex w-full sm:w-auto justify-center bg-white text-black px-4 py-2 rounded-lg font-bold items-center gap-2 hover:bg-neutral-200">
                  <Plus size={18} /> Ajouter un article
                </button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {platsAndDrinks.map(item => (
                  <GlassCard key={item.id} className="overflow-hidden flex flex-col group">
                    <div className="h-32 bg-neutral-800 relative w-full border-b border-white/5">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="flex items-center justify-center w-full h-full text-neutral-600"><Utensils size={32}/></div>
                      )}
                      <span className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-white border border-white/10">{item.price} FCFA</span>
                      <span className="absolute top-2 left-2 bg-charcoal/80 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-meat border border-white/10">{item.category}</span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h4 className="font-bold text-white mb-1">{item.name}</h4>
                      {item.options && item.options.length > 0 && (
                        <p className="text-xs text-neutral-400 mt-2">Options: {item.options.join(', ')}</p>
                      )}
                      <div className="mt-auto pt-4 flex justify-end">
                        <button onClick={() => setPendingDelete({ type: 'menu', id: item.id, label: item.name })} className="text-neutral-500 hover:text-red-500 p-2 rounded-lg hover:bg-red-500/10">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </GlassCard>
                ))}
             </div>
           </div>
         )}

         {activeTab === 'formules' && (
           <div className="space-y-6 animate-fade-in pr-2 md:pr-4 pb-4">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/5 p-4 rounded-xl border border-white/5 gap-4">
                <div>
                  <h3 className="font-bold text-lg">Formules et Menus</h3>
                  <p className="text-xs text-neutral-400">Créez des combos. Précisez la composition du menu.</p>
                </div>
                <button onClick={() => openEditor('FORMULE')} className="flex w-full sm:w-auto justify-center bg-meat text-white px-4 py-2 rounded-lg font-bold items-center gap-2 hover:bg-meat-light">
                  <Plus size={18} /> Créer Formule
                </button>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {formules.map(item => (
                  <GlassCard key={item.id} className="flex flex-col sm:flex-row p-4 gap-4 group">
                    <div className="w-full sm:w-32 h-32 bg-neutral-800 rounded-lg overflow-hidden shrink-0">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="flex items-center justify-center w-full h-full text-neutral-600"><Layers size={24}/></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                         <h4 className="font-bold text-lg text-white">{item.name}</h4>
                         <span className="font-bold text-meat">{item.price} FCFA</span>
                      </div>
                      <p className="text-sm text-neutral-400 mt-1">{item.description}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                         {item.formuleItems?.map((fItem, i) => (
                           <span key={i} className="text-xs bg-white/10 px-2 py-1 rounded text-neutral-300">{fItem}</span>
                         ))}
                      </div>
                    </div>
                    <div className="flex flex-col justify-between items-end">
                        <button onClick={() => setPendingDelete({ type: 'menu', id: item.id, label: item.name })} className="text-neutral-500 hover:text-red-500 p-2 rounded-lg hover:bg-red-500/10">
                          <Trash2 size={16} />
                        </button>
                    </div>
                  </GlassCard>
                ))}
             </div>
           </div>
         )}


        {/* Staff Tab */}
        {activeTab === 'staff' && (
          <div className="space-y-6 pr-2 md:pr-4 pb-4 animate-fade-in">
             <GlassCard className="p-4 space-y-3">
               <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
                 <div>
                   <label className="text-xs text-neutral-400">Nom</label>
                   <input 
                     value={newStaff.name || ''} 
                     onChange={e => setNewStaff({...newStaff, name: e.target.value})} 
                     className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white outline-none" 
                     placeholder="Ex: Paul" 
                   />
                 </div>
                 <div>
                   <label className="text-xs text-neutral-400">PIN (4 chiffres)</label>
                   <input 
                     maxLength={4}
                     value={newStaff.pin || ''} 
                     onChange={e => setNewStaff({...newStaff, pin: e.target.value.replace(/[^0-9]/g, '')})} 
                     className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white outline-none tracking-widest text-center" 
                   />
                 </div>
                 <div>
                   <label className="text-xs text-neutral-400">Rôle</label>
                   <select 
                      value={newStaff.role}
                      onChange={e => setNewStaff({...newStaff, role: e.target.value as UserRole})}
                      className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white outline-none"
                   >
                     <option value={UserRole.WAITER}>Serveur(se)</option>
                     <option value={UserRole.CHEF}>Chef(fe)</option>
                     <option value={UserRole.STOCK}>Stock</option>
                     <option value={UserRole.MANAGER}>Manager</option>
                   </select>
                 </div>
                 <button onClick={handleAddStaff} className="bg-blue-500 text-white font-bold p-2 rounded-lg flex justify-center items-center gap-2 hover:bg-blue-400">
                   <Plus size={18} /> Ajouter 
                 </button>
               </div>
               {staffError && (
                 <p className="text-xs text-red-400 font-medium">{staffError}</p>
               )}
             </GlassCard>

             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
               {staffList.map(staff => (
                 <div key={staff.id} className="flex justify-between items-center bg-white/5 border border-white/5 p-4 rounded-xl">
                   <div className="flex flex-col">
                     <p className="font-bold text-white">{staff.name}</p>
                     <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full w-max text-neutral-300 mt-1">{staff.role}</span>
                   </div>
                   <div className="flex items-center gap-4">
                     <span className="font-mono bg-black/50 px-2 py-1 rounded text-red-400 text-sm">{staff.pin}</span>
                     <button onClick={() => setPendingDelete({ type: 'staff', id: staff.id, label: staff.name })} className="text-neutral-500 hover:text-red-500">
                       <Trash2 size={16} />
                     </button>
                   </div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {/* Tables Tab */}
        {activeTab === 'tables' && (
          <div className="space-y-6 animate-fade-in pr-2 md:pr-4 pb-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/5 p-4 rounded-xl border border-white/5 gap-4">
               <div>
                 <h3 className="font-bold text-lg">Plan de Salle</h3>
                 <p className="text-xs text-neutral-400">Ajoutez des tables ou retirez-les.</p>
               </div>
               <button onClick={handleAddTable} className="flex w-full sm:w-auto justify-center bg-amber-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-amber-400 items-center gap-2">
                 <Plus size={18} /> Nouvelle Table
               </button>
             </div>
             
             <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
               {tables.map(table => (
                  <div key={table.id} className="bg-white/5 border border-white/5 p-3 md:p-4 rounded-xl flex flex-col items-center gap-2 relative group">
                    <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center border-2 border-neutral-600">
                      <span className="font-bold cursor-default text-xs whitespace-nowrap">Table {table.id}</span>
                    </div>
                    <span className="text-[10px] md:text-xs text-neutral-500 text-center">{table.seats} places</span>
                    <button 
                      onClick={() => setPendingDelete({ type: 'table', id: String(table.id), label: `Table ${table.id}` })}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full md:opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
               ))}
             </div>
          </div>
        )}

      </div>

      {/* Editor Drawer (Slide over on desktop, Bottom Sheet on mobile) */}
      {isEditorOpen && (
        <>
          {/* Backdrop for mobile to click out */}
          <div 
             className="fixed md:hidden inset-0 bg-black/60 z-50 backdrop-blur-sm animate-fade-in"
             onClick={() => setIsEditorOpen(false)}
          />
          <div className="fixed md:absolute bottom-0 md:bottom-auto top-auto md:top-0 right-0 h-[92vh] md:h-full w-full md:w-[450px] bg-charcoal md:bg-charcoal/95 md:backdrop-blur-xl border-t md:border-l border-white/10 shadow-2xl z-50 flex flex-col animate-slide-up md:animate-slide-left rounded-t-2xl md:rounded-none overflow-hidden">
            
            {/* Grab handle for bottom sheet visual affordance */}
            <div className="w-full h-6 flex justify-center items-center md:hidden shrink-0 mt-1">
              <div className="w-12 h-1.5 bg-white/20 rounded-full" />
            </div>

            <div className="flex justify-between items-center p-4 border-b border-white/10 shrink-0">
              <h3 className="font-bold text-lg">{newMenu.type === 'FORMULE' ? 'Nouvelle Formule' : 'Nouveau Plat'}</h3>
            <button onClick={() => setIsEditorOpen(false)} className="text-neutral-400 hover:text-white p-2">
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
             
             <div>
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 block">Photo URL</label>
                <div className="flex gap-2">
                  <input 
                    value={newMenu.image || ''} 
                    onChange={e => setNewMenu({...newMenu, image: e.target.value})} 
                    className="flex-1 bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white outline-none" 
                    placeholder="https://..." 
                  />
                </div>
                {newMenu.image ? (
                  <div className="mt-2 h-32 w-full rounded-lg overflow-hidden border border-white/10">
                    <img src={newMenu.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" alt="Aperçu"/>
                  </div>
                ) : (
                  <div className="mt-2 h-32 w-full rounded-lg border border-dashed border-white/20 flex flex-col items-center justify-center text-neutral-500">
                    <ImageIcon size={24} className="mb-2" />
                    <span className="text-xs">Aperçu photo</span>
                  </div>
                )}
             </div>

             <div className="grid grid-cols-2 gap-4">
                 <div className="col-span-2">
                   <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 block">Nom</label>
                   <input 
                     value={newMenu.name || ''} 
                     onChange={e => setNewMenu({...newMenu, name: e.target.value})} 
                     className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white outline-none" 
                     placeholder={newMenu.type === 'FORMULE' ? "Ex: Menu Midi" : "Ex: Burger Maison"} 
                   />
                 </div>
                 <div>
                   <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 block">Prix (FCFA)</label>
                   <input 
                     type="number"
                     value={newMenu.price || ''} 
                     onChange={e => setNewMenu({...newMenu, price: Number(e.target.value)})} 
                     className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white outline-none" 
                   />
                 </div>
                 <div>
                   <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 block">Catégorie</label>
                   <select 
                      value={newMenu.category}
                      onChange={e => setNewMenu({...newMenu, category: e.target.value as MenuItem['category']})}
                      className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white outline-none focus:bg-charcoal"
                   >
                     {newMenu.type === 'FORMULE' ? (
                        <option value="FORMULES">Formules</option>
                     ) : (
                       <>
                         <option value="STARTER">Entrées</option>
                         <option value="PLATS">Plats</option>
                         <option value="DESSERT">Dessert</option>
                         <option value="COCKTAIL">Cocktails</option>
                         <option value="BOISSONS">Boissons</option>
                         <option value="VIN">Vins</option>
                       </>
                     )}
                   </select>
                 </div>
             </div>

             {newMenu.type === 'FORMULE' && (
                <div>
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 block">Description Courte</label>
                  <textarea 
                    value={newMenu.description || ''} 
                    onChange={e => setNewMenu({...newMenu, description: e.target.value})} 
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white outline-none min-h-[80px]" 
                    placeholder="Ex: Formule plat + boisson au choix..." 
                  />
                </div>
             )}

             {/* Dynamic Options for Items */}
             {newMenu.type === 'ITEM' && (
               <div>
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 block">Garnitures / Cuissons (Options)</label>
                  <div className="flex gap-2">
                    <input 
                       value={optionInput}
                       onChange={e => setOptionInput(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && handleAddOption()}
                       className="flex-1 bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white outline-none" 
                       placeholder="Ex: Sauce Poivre, ou À point" 
                     />
                     <button onClick={handleAddOption} className="bg-white/10 hover:bg-white/20 p-2 text-white rounded-lg"><Plus size={18}/></button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {newMenu.options?.map((opt, idx) => (
                      <span key={idx} className="bg-white/10 text-white text-xs py-1 pl-3 pr-1 rounded-full flex items-center gap-1">
                        {opt}
                        <button onClick={() => removeOption(idx)} className="hover:bg-white/20 p-1 rounded-full"><X size={12} /></button>
                      </span>
                    ))}
                  </div>
               </div>
             )}

             {/* Dynamic Composition for Formules */}
             {newMenu.type === 'FORMULE' && (
               <div>
                  <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 block">Composition de la formule</label>
                  <div className="flex gap-2">
                    <input 
                       value={formuleItemInput}
                       onChange={e => setFormuleItemInput(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && handleAddFormuleItem()}
                       className="flex-1 bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white outline-none" 
                       placeholder="Ex: 1 Entrée au choix" 
                     />
                     <button onClick={handleAddFormuleItem} className="bg-white/10 hover:bg-white/20 p-2 text-white rounded-lg"><Plus size={18}/></button>
                  </div>
                  <div className="flex flex-col gap-2 mt-3">
                    {newMenu.formuleItems?.map((fItem, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/10 text-white text-sm py-2 px-3 rounded-lg flex items-center justify-between">
                        {fItem}
                        <button onClick={() => removeFormuleItem(idx)} className="text-neutral-500 hover:text-red-400 p-1 rounded-full"><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
               </div>
             )}

          </div>

          <div className="p-4 border-t border-white/10 bg-black/20">
            <button onClick={handleSaveMenu} className="w-full bg-meat text-white font-bold py-3 rounded-xl flex justify-center items-center gap-2 hover:bg-meat-light">
               <Save size={20} /> {newMenu.type === 'FORMULE' ? 'Enregistrer la Formule' : 'Enregistrer le Plat'}
            </button>
          </div>
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-charcoal border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Confirmer la suppression</h3>
            <p className="text-sm text-neutral-400 mb-6">
              Voulez-vous vraiment supprimer <strong className="text-white">{pendingDelete.label}</strong> ?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDeleteAction}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminPanel;
