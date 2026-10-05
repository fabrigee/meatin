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
        image: newMenu.image || `https://picsum.photos/seed/${newMenu.name}/400`,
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
    if (!newStaff.name || !newStaff.pin || newStaff.pin.length !== 4) return alert("PIN doit avoir 4 chiffres");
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

  const handleDeleteMenu = async (id: string) => {
    if(confirm("Supprimer cet article ?")) {
      await deleteDoc(doc(db, 'menu_items', id));
    }
  };

  const handleDeleteStaff = async (id: string) => {
    if(confirm("Retirer cet employé ?")) {
      await deleteDoc(doc(db, 'staff', id));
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

  const handleDeleteTable = async (id: number) => {
    if(confirm(`Supprimer la table ${id} ?`)) {
      await deleteDoc(doc(db, 'tables', String(id)));
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full gap-4 md:gap-6 relative">
      {/* Desktop Sidebar / Mobile Bottom Tab Bar */}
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
                <button onClick={() => openEditor('ITEM')} className="hidden md:flex w-full sm:w-auto justify-center bg-white text-black px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-neutral-200">
                  <Plus size={18} /> Ajouter un Item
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
                        <button onClick={() => handleDeleteMenu(item.id)} className="text-neutral-500 hover:text-red-500 p-2 rounded-lg hover:bg-red-500/10">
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
                <button onClick={() => openEditor('FORMULE')} className="hidden md:flex w-full sm:w-auto justify-center bg-meat text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-meat-light">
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
                        <button onClick={() => handleDeleteMenu(item.id)} className="text-neutral-500 hover:text-red-500 p-2 rounded-lg hover:bg-red-500/10">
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
             <GlassCard className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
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
                 <label className="text-xs text-neutral-400">PIN (4 numéros)</label>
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
                    onChange={e => setNewStaff({...newStaff, role: e.target.value as any})}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white outline-none"
                 >
                   <option value={UserRole.WAITER}>Serveur(se)</option>
                   <option value={UserRole.CHEF}>Chef(fe)</option>
                   <option value={UserRole.MANAGER}>Manager</option>
                 </select>
               </div>
               <button onClick={handleAddStaff} className="bg-blue-500 text-white font-bold p-2 rounded-lg flex justify-center items-center gap-2 hover:bg-blue-400">
                 <Plus size={18} /> Ajouter 
               </button>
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
                     <button onClick={() => handleDeleteStaff(staff.id)} className="text-neutral-500 hover:text-red-500">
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
                 <p className="text-xs text-neutral-400">Ajoutez des tables ou retirez les.</p>
               </div>
               <button onClick={handleAddTable} className="hidden md:flex w-full sm:w-auto justify-center bg-amber-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-amber-400 items-center gap-2">
                 <Plus size={18} /> Nouvelle Table
               </button>
             </div>
             
             <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
               {tables.map(table => (
                  <div key={table.id} className="bg-white/5 border border-white/5 p-3 md:p-4 rounded-xl flex flex-col items-center gap-2 relative group">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-neutral-800 rounded-full flex items-center justify-center border-2 border-neutral-600">
                      <span className="font-bold cursor-default text-sm md:text-base">{table.id}</span>
                    </div>
                    <span className="text-[10px] md:text-xs text-neutral-500 text-center">{table.seats} places</span>
                    <button 
                      onClick={() => handleDeleteTable(table.id)}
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
                    <img src={newMenu.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" alt="Preview"/>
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
                      onChange={e => setNewMenu({...newMenu, category: e.target.value as any})}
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
                       placeholder="Ex: Sauce Poivre, ou A point" 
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

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-charcoal/90 backdrop-blur-xl border-t border-white/10 z-30 pb-safe pb-[env(safe-area-inset-bottom)]">
        <div className="flex justify-around items-center h-16">
          <button onClick={() => setActiveTab('plats')} className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${activeTab === 'plats' ? 'text-meat' : 'text-neutral-500 hover:text-white'}`}>
             <Utensils size={20} strokeWidth={activeTab === 'plats' ? 2.5 : 2} />
             <span className="text-[10px] font-medium">Plats</span>
          </button>
          <button onClick={() => setActiveTab('formules')} className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${activeTab === 'formules' ? 'text-meat' : 'text-neutral-500 hover:text-white'}`}>
             <Layers size={20} strokeWidth={activeTab === 'formules' ? 2.5 : 2} />
             <span className="text-[10px] font-medium">Formules</span>
          </button>
          
          <button onClick={() => setActiveTab('staff')} className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${activeTab === 'staff' ? 'text-blue-500' : 'text-neutral-500 hover:text-white'}`}>
             <Users size={20} strokeWidth={activeTab === 'staff' ? 2.5 : 2} />
             <span className="text-[10px] font-medium">Equipe</span>
          </button>
          <button onClick={() => setActiveTab('tables')} className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${activeTab === 'tables' ? 'text-amber-500' : 'text-neutral-500 hover:text-white'}`}>
             <LayoutGrid size={20} strokeWidth={activeTab === 'tables' ? 2.5 : 2} />
             <span className="text-[10px] font-medium">Salle</span>
          </button>
        </div>
      </div>

      {/* Mobile Floating Action Button (FAB) */}
      <button 
        className={`md:hidden fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg flex items-center justify-center z-30 active:scale-95 transition-transform ${
          activeTab === 'staff' ? 'bg-blue-500 text-white' : 
          activeTab === 'tables' ? 'bg-amber-500 text-white' : 
          'bg-meat text-white'
        }`}
        onClick={() => {
          if (activeTab === 'plats') {
            setNewMenu({ ...initialMenuState, type: 'ITEM' });
            setIsEditorOpen(true);
          } else if (activeTab === 'formules') {
            setNewMenu({ ...initialMenuState, type: 'FORMULE' });
            setIsEditorOpen(true);
          } else if (activeTab === 'staff') {
            // Logic to add staff would go here if there was a separate screen/modal
          } else if (activeTab === 'tables') {
            // Logic to add a table
          }
        }}
      >
        <Plus size={24} />
      </button>

    </div>
  );
};

export default AdminPanel;
