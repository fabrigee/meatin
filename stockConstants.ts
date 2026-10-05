import { StockProduct, StockLocation } from './types';

export const STOCK_LOCATIONS: StockLocation[] = [
  'Bar',
  'Cuisine / Frais',
  'Congélateur',
  'Réserve sèche'
];

export const INITIAL_STOCK_PRODUCTS: StockProduct[] = [
  // --- BAR ---
  {
    id: 'prod-bar-1',
    name: 'Bière BB Lomé (GM)',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (12 btles)', factor: 12 },
    isKeyProduct: true,
    alertThreshold: 24,
    aliases: ['BB', 'BBLomé', 'BB GM'],
    price: 1000,
    active: true
  },
  {
    id: 'prod-bar-2',
    name: 'Flag Spéciale (GM)',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (12 btles)', factor: 12 },
    isKeyProduct: true,
    alertThreshold: 24,
    aliases: ['Flg', 'Flag', 'Flag Spéc'],
    price: 1000,
    active: true
  },
  {
    id: 'prod-bar-3',
    name: 'Beaufort Lager (GM)',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (12 btles)', factor: 12 },
    isKeyProduct: true,
    alertThreshold: 18,
    aliases: ['Bft', 'Beaufort'],
    price: 1200,
    active: true
  },
  {
    id: 'prod-bar-4',
    name: 'Castel Beer (GM)',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (12 btles)', factor: 12 },
    isKeyProduct: true,
    alertThreshold: 18,
    aliases: ['Castel', 'Cst'],
    price: 1000,
    active: true
  },
  {
    id: 'prod-bar-5',
    name: 'Guinness Stout (GM)',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (12 btles)', factor: 12 },
    isKeyProduct: true,
    alertThreshold: 12,
    aliases: ['Guin', 'GNS', 'Guinness'],
    price: 1500,
    active: true
  },
  {
    id: 'prod-bar-6',
    name: 'Pilsner SNB',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (12 btles)', factor: 12 },
    isKeyProduct: true,
    alertThreshold: 12,
    aliases: ['Pils', 'SNB'],
    price: 1000,
    active: true
  },
  {
    id: 'prod-bar-7',
    name: 'Awooyo Bière Brune',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (12 btles)', factor: 12 },
    isKeyProduct: true,
    alertThreshold: 12,
    aliases: ['Awooyo', 'Awo'],
    price: 1000,
    active: true
  },
  {
    id: 'prod-bar-8',
    name: 'Heineken Bouteille',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Carton (24 btles)', factor: 24 },
    isKeyProduct: true,
    alertThreshold: 12,
    aliases: ['Hnk', 'Heineken'],
    price: 1500,
    active: true
  },
  {
    id: 'prod-bar-9',
    name: 'Coca-Cola (Verre)',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (24 btles)', factor: 24 },
    isKeyProduct: true,
    alertThreshold: 24,
    aliases: ['Coca', 'Coke'],
    price: 800,
    active: true
  },
  {
    id: 'prod-bar-10',
    name: 'Fanta Orange (Verre)',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (24 btles)', factor: 24 },
    isKeyProduct: false,
    alertThreshold: 18,
    aliases: ['Fanta'],
    price: 800,
    active: true
  },
  {
    id: 'prod-bar-11',
    name: 'Sprite (Verre)',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Casier (24 btles)', factor: 24 },
    isKeyProduct: false,
    alertThreshold: 12,
    aliases: ['Sprite'],
    price: 800,
    active: true
  },
  {
    id: 'prod-bar-12',
    name: 'Eau Minérale Eau-Vive 1.5L',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Pack (6 btles)', factor: 6 },
    isKeyProduct: true,
    alertThreshold: 18,
    aliases: ['Eau', 'EV', 'Eau-Vive'],
    price: 500,
    active: true
  },
  {
    id: 'prod-bar-13',
    name: 'Red Bull Canette',
    location: 'Bar',
    baseUnit: 'canette',
    packageUnit: { name: 'Carton (24 canettes)', factor: 24 },
    isKeyProduct: false,
    alertThreshold: 10,
    aliases: ['RedB', 'RB'],
    price: 1500,
    active: true
  },
  {
    id: 'prod-bar-14',
    name: 'Vin Rouge Bouteille',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Carton (6 btles)', factor: 6 },
    isKeyProduct: false,
    alertThreshold: 6,
    aliases: ['VinR', 'Rouge'],
    price: 10000,
    active: true
  },
  {
    id: 'prod-bar-15',
    name: 'Vin Blanc Bouteille',
    location: 'Bar',
    baseUnit: 'bouteille',
    packageUnit: { name: 'Carton (6 btles)', factor: 6 },
    isKeyProduct: false,
    alertThreshold: 4,
    aliases: ['VinB', 'Blanc'],
    price: 10000,
    active: true
  },

  // --- CONGÉLATEUR ---
  {
    id: 'prod-cong-1',
    name: 'Poulet Bicyclette entier',
    location: 'Congélateur',
    baseUnit: 'pièce',
    isKeyProduct: true,
    alertThreshold: 10,
    aliases: ['Poul', 'Poulet', 'Bicyclette'],
    price: 4500,
    active: true
  },
  {
    id: 'prod-cong-2',
    name: 'Pintade locale entière',
    location: 'Congélateur',
    baseUnit: 'pièce',
    isKeyProduct: true,
    alertThreshold: 8,
    aliases: ['Pint', 'Pintade'],
    price: 6000,
    active: true
  },
  {
    id: 'prod-cong-3',
    name: 'Viande de Mouton découpée',
    location: 'Congélateur',
    baseUnit: 'tas',
    isKeyProduct: true,
    alertThreshold: 15,
    aliases: ['Mouton', 'Mout'],
    price: 5000,
    active: true
  },
  {
    id: 'prod-cong-4',
    name: 'Viande de Chèvre découpée',
    location: 'Congélateur',
    baseUnit: 'tas',
    isKeyProduct: false,
    alertThreshold: 10,
    aliases: ['Chèvre', 'Chv'],
    price: 5000,
    active: true
  },
  {
    id: 'prod-cong-5',
    name: 'Cailles fraîches/congelées',
    location: 'Congélateur',
    baseUnit: 'pièce',
    packageUnit: { name: 'Paquet (10 pièces)', factor: 10 },
    isKeyProduct: false,
    alertThreshold: 10,
    aliases: ['Caille'],
    price: 2500,
    active: true
  },
  {
    id: 'prod-cong-6',
    name: 'Canard entier',
    location: 'Congélateur',
    baseUnit: 'pièce',
    isKeyProduct: false,
    alertThreshold: 4,
    aliases: ['Canard'],
    price: 9000,
    active: true
  },
  {
    id: 'prod-cong-7',
    name: 'Saucisses grillade',
    location: 'Congélateur',
    baseUnit: 'paquet',
    isKeyProduct: false,
    alertThreshold: 5,
    aliases: ['Sauc', 'Saucisse'],
    price: 3500,
    active: true
  },
  {
    id: 'prod-cong-8',
    name: 'Merguez de boeuf',
    location: 'Congélateur',
    baseUnit: 'paquet',
    isKeyProduct: false,
    alertThreshold: 5,
    aliases: ['Merg', 'Merguez'],
    price: 4000,
    active: true
  },

  // --- CUISINE / FRAIS ---
  {
    id: 'prod-cuis-1',
    name: 'Oignons rouges',
    location: 'Cuisine / Frais',
    baseUnit: 'tas',
    isKeyProduct: false,
    alertThreshold: 10,
    aliases: ['Ogn', 'Oignon'],
    price: 1500,
    active: true
  },
  {
    id: 'prod-cuis-2',
    name: 'Piment vert',
    location: 'Cuisine / Frais',
    baseUnit: 'tas',
    isKeyProduct: false,
    alertThreshold: 8,
    aliases: ['PimV'],
    price: 1000,
    active: true
  },
  {
    id: 'prod-cuis-3',
    name: 'Piment rouge',
    location: 'Cuisine / Frais',
    baseUnit: 'tas',
    isKeyProduct: false,
    alertThreshold: 8,
    aliases: ['PimR'],
    price: 1000,
    active: true
  },
  {
    id: 'prod-cuis-4',
    name: 'Tomates fraîches',
    location: 'Cuisine / Frais',
    baseUnit: 'bol',
    isKeyProduct: false,
    alertThreshold: 5,
    aliases: ['Tom', 'Tomate'],
    price: 2000,
    active: true
  },
  {
    id: 'prod-cuis-5',
    name: 'Ail frais',
    location: 'Cuisine / Frais',
    baseUnit: 'tas',
    isKeyProduct: false,
    alertThreshold: 5,
    aliases: ['Ail'],
    price: 1500,
    active: true
  },
  {
    id: 'prod-cuis-6',
    name: 'Gingembre frais',
    location: 'Cuisine / Frais',
    baseUnit: 'tas',
    isKeyProduct: false,
    alertThreshold: 5,
    aliases: ['Ging'],
    price: 1500,
    active: true
  },
  {
    id: 'prod-cuis-7',
    name: 'Moutarde forte',
    location: 'Cuisine / Frais',
    baseUnit: 'pot',
    isKeyProduct: false,
    alertThreshold: 4,
    aliases: ['Mout', 'Moutarde'],
    price: 1200,
    active: true
  },

  // --- RÉSERVE SÈCHE ---
  {
    id: 'prod-res-1',
    name: 'Riz parfumé de cuisson',
    location: 'Réserve sèche',
    baseUnit: 'bol',
    packageUnit: { name: 'Sac (40 bols)', factor: 40 },
    isKeyProduct: true,
    alertThreshold: 15,
    aliases: ['Riz'],
    price: 1500,
    active: true
  },
  {
    id: 'prod-res-2',
    name: 'Huile végétale de friture',
    location: 'Réserve sèche',
    baseUnit: 'litre',
    packageUnit: { name: 'Bidon (25 litres)', factor: 25 },
    isKeyProduct: false,
    alertThreshold: 10,
    aliases: ['Huile'],
    price: 1200,
    active: true
  },
  {
    id: 'prod-res-3',
    name: 'Charbon de bois pour braise',
    location: 'Réserve sèche',
    baseUnit: 'sac',
    isKeyProduct: true,
    alertThreshold: 3,
    aliases: ['Charbon'],
    price: 5000,
    active: true
  },
  {
    id: 'prod-res-4',
    name: 'Sel fin de cuisine',
    location: 'Réserve sèche',
    baseUnit: 'sac',
    isKeyProduct: false,
    alertThreshold: 2,
    aliases: ['Sel'],
    price: 3000,
    active: true
  },
  {
    id: 'prod-res-5',
    name: 'Bouillon cube assaisonnement',
    location: 'Réserve sèche',
    baseUnit: 'boîte',
    isKeyProduct: false,
    alertThreshold: 4,
    aliases: ['Cube', 'Maggi'],
    price: 2500,
    active: true
  }
];
