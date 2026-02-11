import { MenuItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  // PLATTERS (Formules)
  { id: 'p1', name: 'Petit Creux', price: 8500, category: 'FORMULES', description: '2 Saucisses, 2 Brochettes, 2 Boulettes, 1/2 Poulet ou Pintade', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=300' },
  { id: 'p2', name: 'Basse Cour', price: 12500, category: 'FORMULES', description: '1/2 Pintade, 1/2 Poulet (Formule Volaille)', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=300' },
  { id: 'p3', name: 'Carnivore', price: 29000, category: 'FORMULES', description: '1/2 Pintade, 1/2 Poulet, 2 Cailles, 3 Brochettes, 2 Saucisses, 2 Merguez, 2 Steaks, 4 Boulettes', image: 'https://images.unsplash.com/photo-1529193591184-b1d580690dd0?auto=format&fit=crop&q=80&w=300' },
  { id: 'p4', name: 'XXL Arche de Noé', price: 60000, category: 'FORMULES', description: '1 Pintade, 1 Poulet, 4 Cailles, 6 Brochettes, 4 Steaks/Cotelettes', image: 'https://images.unsplash.com/photo-1514326640560-7d063ef2aed5?auto=format&fit=crop&q=80&w=300' },

  // MAIN DISHES (Plats)
  { id: 'm1', name: 'Choukouya Mouton', price: 5000, category: 'PLATS', description: 'Viande épicée et grillée (Mouton)', image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6f54262?auto=format&fit=crop&q=80&w=300' },
  { id: 'm2', name: 'Choukouya Chèvre', price: 5000, category: 'PLATS', description: 'Viande épicée et grillée (Chèvre)', image: 'https://images.unsplash.com/photo-1541544181051-447a16e88c7c?auto=format&fit=crop&q=80&w=300' },
  { id: 'm3', name: 'Dibi de Mouton', price: 6000, category: 'PLATS', description: 'Grillade traditionnelle avec moutarde et oignons', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=300' },
  { id: 'm4', name: 'Canard Entier', price: 10000, category: 'PLATS', description: 'Canard braisé ou grillé', image: 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?auto=format&fit=crop&q=80&w=300' },
  { id: 'm5', name: 'Demi Canard', price: 6000, category: 'PLATS', description: '1/2 Canard braisé ou grillé', image: 'https://images.unsplash.com/photo-1606756616223-1d02c0c70046?auto=format&fit=crop&q=80&w=300' },
  { id: 'm6', name: 'Caille', price: 3000, category: 'PLATS', description: 'Caille grillée à la flamme', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&q=80&w=300' },
  
   // COCKTAILS (Alcoholic & Virgin)
  { id: 'c1', name: 'Piña Colada', price: 5000, category: 'COCKTAIL', description: 'Jus d\'ananas, Rhum ambré, Rhum blanc, Lait de coco', image: 'https://images.unsplash.com/photo-1546171753-97d7676e4602?auto=format&fit=crop&q=80&w=300' },
  { id: 'c2', name: 'Mojito', price: 5000, category: 'COCKTAIL', description: 'Menthe, Citron vert, Sucre, Rhum blanc, Limonade', image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=300' },
  { id: 'c3', name: 'Long Island', price: 6000, category: 'COCKTAIL', description: 'Gin, Téquila, Vodka, Rhum, Cointreau, Coca', image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=300' },
  { id: 'c4', name: 'Ti Punch', price: 4000, category: 'COCKTAIL', description: 'Rhum blanc, Citron vert, Sucre de canne', image: 'https://images.unsplash.com/photo-1599021422703-a1288c42a278?auto=format&fit=crop&q=80&w=300' },
  { id: 'c5', name: 'Margarita', price: 5000, category: 'COCKTAIL', description: 'Téquila, Cointreau, Jus de citron vert', image: 'https://images.unsplash.com/photo-1570598912132-0ba1dc952b7d?auto=format&fit=crop&q=80&w=300' },
  { id: 'c6', name: 'Cosmopolitain', price: 5000, category: 'COCKTAIL', description: 'Cranberry, Triple sec, Vodka, Citron vert', image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=300' },
  
  // VIRGINS
  { id: 'v1', name: 'Virgin Mojito', price: 3000, category: 'COCKTAIL', description: 'Menthe, Citron vert, Sucre, Limonade (Sans Alcool)', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=300' },
  { id: 'v2', name: 'Bora-Bora', price: 3000, category: 'COCKTAIL', description: 'Ananas, Passion, Grenadine', image: 'https://images.unsplash.com/photo-1629246146115-54625b42d100?auto=format&fit=crop&q=80&w=300' },
  { id: 'v3', name: 'Indien', price: 3000, category: 'COCKTAIL', description: 'Orangina, Grenadine, Orange', image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=300' },
  { id: 'v4', name: 'Menthe Passion', price: 3000, category: 'COCKTAIL', description: 'Fruit de la passion, Sirop de menthe', image: 'https://images.unsplash.com/photo-1536935338788-843bb528a0b9?auto=format&fit=crop&q=80&w=300' },

  // DRINKS (Boissons)
  { id: 'd1', name: 'Bière BB/SNB (GM)', price: 1000, category: 'BOISSONS', description: 'Grande Modèle', image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&q=80&w=300' },
  { id: 'd2', name: 'Bière Importée', price: 1500, category: 'BOISSONS', description: 'Heineken, Castel...', image: 'https://images.unsplash.com/photo-1567696911980-2eed69a46042?auto=format&fit=crop&q=80&w=300' },
  { id: 'd3', name: 'Guiness (GM)', price: 1500, category: 'BOISSONS', description: 'Stout', image: 'https://images.unsplash.com/photo-1571506538622-d3cf4eec01ae?auto=format&fit=crop&q=80&w=300' },
  { id: 'd4', name: 'Sucrerie BB/SNB', price: 800, category: 'BOISSONS', description: 'Coca, Fanta, Sprite...', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=300' },
  { id: 'd5', name: 'Eau Minérale', price: 500, category: 'BOISSONS', description: '1.5L', image: 'https://images.unsplash.com/photo-1564419320461-6870880221ad?auto=format&fit=crop&q=80&w=300' },
  { id: 'd6', name: 'Red Bull', price: 1000, category: 'BOISSONS', description: 'Boisson énergisante', image: 'https://images.unsplash.com/photo-1598614187854-26a60e982dc4?auto=format&fit=crop&q=80&w=300' },

  // WINES
  { id: 'w1', name: 'Verre de Vin', price: 2500, category: 'VIN', description: 'Rouge, Blanc ou Rosé', image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&q=80&w=300' },
  { id: 'w2', name: 'Carafe de Vin', price: 6000, category: 'VIN', description: 'Pichet', image: 'https://images.unsplash.com/photo-1568213816046-0ee1c42bd559?auto=format&fit=crop&q=80&w=300' },
  { id: 'w3', name: 'Bouteille Vin Rouge', price: 10000, category: 'VIN', description: 'Sélection du moment', image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&q=80&w=300' },
];

export const MOCK_TABLES = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  status: 'AVAILABLE',
  seats: i % 2 === 0 ? 4 : 2,
}));

export const APP_NAME = "Meat'in Grill";
export const CURRENCY = "FCFA";