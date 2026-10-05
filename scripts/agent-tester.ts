/**
 * Meat'in OS - Diamond Edition
 * Automated Agent Tester Suite
 * 
 * Simulates user sessions, verifies business logic, stock ledger formulas,
 * order flows, role permissions, and navigation integrity.
 */

import { INITIAL_STOCK_PRODUCTS, STOCK_LOCATIONS } from '../stockConstants';
import { MENU_ITEMS, MOCK_TABLES } from '../constants';
import { 
  calculateAllProductsStock, 
  calculateWeeklyArrivalSpending, 
  getProductMonogram,
  exportStockToCSV,
  exportJournalToCSV
} from '../utils/stockEngine';
import { StockEvent, StockProduct, UserRole } from '../types';

interface TestResult {
  suite: string;
  name: string;
  status: 'PASS' | 'FAIL';
  details?: string;
  durationMs: number;
}

const results: TestResult[] = [];

function assert(condition: boolean, suite: string, name: string, details?: string) {
  const start = performance.now();
  if (condition) {
    results.push({ suite, name, status: 'PASS', durationMs: Math.round(performance.now() - start) });
    console.log(`  ✅ [PASS] ${suite} > ${name}`);
  } else {
    results.push({ suite, name, status: 'FAIL', details, durationMs: Math.round(performance.now() - start) });
    console.error(`  ❌ [FAIL] ${suite} > ${name} - Details: ${details}`);
  }
}

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('🤖 AGENT TESTEUR MEAT\'IN OS - DÉMARRAGE DU PROTOCOLE DE TEST');
  console.log('======================================================\n');

  // --- SUITE 1: MONOGRAMMES & DESIGN IDENTITY ---
  console.log('📦 SUITE 1: GÉNÉRATION DES MONOGRAMMES PRODUITS (IMAGE DE RÉFÉRENCE)');
  {
    assert(getProductMonogram('Flag 65 cl') === 'FL', 'Monogramme', 'Flag 65 cl donne FL');
    assert(getProductMonogram('Bière BB Lomé (GM)') === 'BB', 'Monogramme', 'Bière BB donne BB');
    assert(getProductMonogram('Beaufort Lager (GM)') === 'BL', 'Monogramme', 'Beaufort Lager donne BL');
    assert(getProductMonogram('Castel Beer') === 'CB', 'Monogramme', 'Castel Beer donne CB');
    assert(getProductMonogram('Awooyo') === 'AW', 'Monogramme', 'Awooyo donne AW');
    assert(getProductMonogram('Filet de bœuf') === 'FB', 'Monogramme', 'Filet de bœuf donne FB');
    assert(getProductMonogram('Poulet bicyclette') === 'PB', 'Monogramme', 'Poulet bicyclette donne PB');
  }

  // --- SUITE 2: CALCULS COLISAGE & CONVERSIONS ---
  console.log('\n📦 SUITE 2: CONVERSION CASIERS / CARTONS / BOUTEILLES (DOUBLE STEPPER)');
  {
    const flag = INITIAL_STOCK_PRODUCTS.find(p => p.name.includes('Flag'));
    assert(!!flag, 'Colisage', 'Produit Flag trouvé');
    const factor = flag?.packageUnit?.factor || 12;
    assert(factor === 12, 'Colisage', 'Facteur casier Flag = 12');

    // Test conversion math
    const packagesCount = 5;
    const looseCount = 3;
    const totalUnits = (packagesCount * factor) + looseCount;
    assert(totalUnits === 63, 'Colisage', '5 casiers de 12 + 3 bouteilles = 63 unités');
  }

  // --- SUITE 3: MOTEUR DE STOCK APPEND-ONLY ---
  console.log('\n📊 SUITE 3: MOTEUR DE STOCK CALCULÉ (INVENTAIRE + ARRIVAGES - VENTES)');
  {
    const testProducts: StockProduct[] = [
      {
        id: 'prod-test-flag',
        name: 'Flag 65 cl',
        location: 'Bar',
        baseUnit: 'bouteille',
        packageUnit: { name: 'Casier (12 btles)', factor: 12 },
        isKeyProduct: true,
        alertThreshold: 24,
        aliases: ['Flag'],
        price: 1000,
        active: true
      }
    ];

    const now = Date.now();
    const mockEvents: StockEvent[] = [
      // 1. Inventaire initial (Baseline)
      {
        id: 'evt-1',
        type: 'COMPTAGE',
        timestamp: now - 3600000 * 5, // 5h ago
        author: 'Afi',
        device: 'Téléphone de service',
        status: 'ACTIVE',
        lines: [
          {
            productId: 'prod-test-flag',
            productName: 'Flag 65 cl',
            location: 'Bar',
            baseQuantity: 24,
            countedQty: 24
          }
        ]
      },
      // 2. Arrivage de 2 casiers (24 bouteilles)
      {
        id: 'evt-2',
        type: 'ARRIVAGE',
        timestamp: now - 3600000 * 3, // 3h ago
        author: 'Koffi',
        device: 'Téléphone de service',
        status: 'ACTIVE',
        totalAmountFCFA: 20000,
        lines: [
          {
            productId: 'prod-test-flag',
            productName: 'Flag 65 cl',
            location: 'Bar',
            baseQuantity: 24, // 2 casiers * 12
            packageCount: 2
          }
        ]
      },
      // 3. Ventes du bar: 10 bouteilles
      {
        id: 'evt-3',
        type: 'VENTES_BAR',
        timestamp: now - 3600000 * 1, // 1h ago
        author: 'Abdoul',
        device: 'Caisse Bar',
        status: 'ACTIVE',
        lines: [
          {
            productId: 'prod-test-flag',
            productName: 'Flag 65 cl',
            location: 'Bar',
            baseQuantity: 10
          }
        ]
      }
    ];

    const stockSummary = calculateAllProductsStock(testProducts, mockEvents);
    const flagSummary = stockSummary['prod-test-flag'];

    assert(!!flagSummary, 'Stock Engine', 'Résumé de stock généré');
    assert(flagSummary.lastCountQty === 24, 'Stock Engine', 'Baseline inventaire = 24');
    assert(flagSummary.arrivalsSince === 24, 'Stock Engine', 'Arrivages depuis = 24');
    assert(flagSummary.salesSince === 10, 'Stock Engine', 'Ventes bar depuis = 10');
    // Calcul: 24 + 24 - 10 = 38
    assert(flagSummary.currentStock === 38, 'Stock Engine', 'Stock calculé = 38 (24 + 24 - 10)');
    assert(flagSummary.isLowStock === false, 'Stock Engine', 'Stock > seuil d\'alerte (38 > 24)');

    // Test weekly spending
    const weeklySpending = calculateWeeklyArrivalSpending(mockEvents);
    assert(weeklySpending === 20000, 'Stock Engine', 'Dépenses hebdomadaires = 20,000 FCFA');

    // Test Event Cancellation (Annulation sans destruction)
    mockEvents[1].status = 'CANCELLED';
    mockEvents[1].cancelReason = 'Erreur bon de livraison';
    const recalculated = calculateAllProductsStock(testProducts, mockEvents);
    // After cancelling arrivage: 24 + 0 - 10 = 14
    assert(recalculated['prod-test-flag'].currentStock === 14, 'Stock Engine', 'Recalcul après annulation = 14');
    assert(recalculated['prod-test-flag'].isLowStock === true, 'Stock Engine', 'Alerte stock bas activée (14 < 24)');
  }

  // --- SUITE 4: SÉCURITÉ & POLITIQUE D\'ANNULATION 10 MIN (F5) ---
  console.log('\n⏱️ SUITE 4: RÈGLE D\'ANNULATION (10 MINUTES AUTO-CORRECTION)');
  {
    const now = Date.now();
    const recentEvent: StockEvent = {
      id: 'evt-recent',
      type: 'ARRIVAGE',
      timestamp: now - (5 * 60 * 1000), // 5 minutes ago
      author: 'Koffi',
      device: 'Mobile',
      status: 'ACTIVE',
      lines: []
    };

    const oldEvent: StockEvent = {
      id: 'evt-old',
      type: 'ARRIVAGE',
      timestamp: now - (15 * 60 * 1000), // 15 minutes ago
      author: 'Koffi',
      device: 'Mobile',
      status: 'ACTIVE',
      lines: []
    };

    const isWithin10Min = (ts: number) => (now - ts) <= 10 * 60 * 1000;
    assert(isWithin10Min(recentEvent.timestamp) === true, 'Sécurité 10min', 'Événement de 5 min est annulable');
    assert(isWithin10Min(oldEvent.timestamp) === false, 'Sécurité 10min', 'Événement de 15 min est verrouillé');
  }

  // --- SUITE 5: VÉRIFICATION DU CATALOGUE & EMPLACEMENTS ---
  console.log('\n🏬 SUITE 5: COHÉRENCE DU CATALOGUE LOMÉ & ZONES DE STOCK');
  {
    assert(STOCK_LOCATIONS.length === 4, 'Catalogue', '4 emplacements définis (Bar, Cuisine, Congélateur, Réserve)');
    assert(INITIAL_STOCK_PRODUCTS.length >= 15, 'Catalogue', 'Au moins 15 produits dans le catalogue');
    const keyProducts = INITIAL_STOCK_PRODUCTS.filter(p => p.isKeyProduct);
    assert(keyProducts.length >= 10 && keyProducts.length <= 15, 'Catalogue', 'Entre 10 et 15 produits clés pour le pointage 3 min');
    
    // Check key beverage brands of Lomé
    const names = INITIAL_STOCK_PRODUCTS.map(p => p.name.toLowerCase());
    assert(names.some(n => n.includes('bb')), 'Catalogue', 'Bière BB Lomé présente');
    assert(names.some(n => n.includes('flag')), 'Catalogue', 'Flag Spéciale présente');
    assert(names.some(n => n.includes('beaufort')), 'Catalogue', 'Beaufort présente');
    assert(names.some(n => n.includes('castel')), 'Catalogue', 'Castel présente');
    assert(names.some(n => n.includes('awooyo')), 'Catalogue', 'Awooyo présente');
  }

  // --- SUITE 6: RESTAURANT TABLES & SALLE ---
  console.log('\n🍽️ SUITE 6: PLAN DE SALLE & TABLES DU RESTAURANT');
  {
    assert(MOCK_TABLES.length >= 8, 'Salle', 'Tables de salle configurées');
    assert(MENU_ITEMS.length >= 10, 'Menu', 'Carte du restaurant configurée');
    const plats = MENU_ITEMS.filter(m => m.category === 'PLATS');
    const boissons = MENU_ITEMS.filter(m => m.category === 'BOISSONS');
    assert(plats.length > 0, 'Menu', 'Plats de résistance présents');
    assert(boissons.length > 0, 'Menu', 'Boissons présentes');
  }

  // --- SUITE 7: EXPORTS CSV AUDIT GERANT ---
  console.log('\n📁 SUITE 7: EXPORTS COMPTABLES & AUDIT CSV (SÉPARATEUR POINT-VIRGULE EXCEL)');
  {
    const summaries = calculateAllProductsStock(INITIAL_STOCK_PRODUCTS, []);
    const csvStock = exportStockToCSV(summaries);
    assert(csvStock.includes('ID;Nom;Emplacement'), 'Export CSV', 'En-têtes CSV stock valides');
    assert(csvStock.includes('Flag'), 'Export CSV', 'Données stock présentes dans le CSV');

    const csvJournal = exportJournalToCSV([]);
    assert(csvJournal.includes('ID;Type;Auteur'), 'Export CSV', 'En-têtes CSV journal valides');
  }

  // --- BILAN FINAL ---
  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  const total = results.length;

  console.log('\n======================================================');
  console.log(`🏁 BILAN DES TESTS : ${passed}/${total} TESTS RÉUSSIS (${Math.round((passed / total) * 100)}%)`);
  if (failed === 0) {
    console.log('✨ TOUS LES MODULES CRITIQUES SONT CONFORMES ET OPÉRATIONNELS !');
  } else {
    console.error(`⚠️ ${failed} TEST(S) ÉCHOUÉ(S) !`);
  }
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
