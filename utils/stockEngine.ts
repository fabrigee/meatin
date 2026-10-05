import { StockProduct, StockEvent, ProductStockSummary } from '../types';

/**
 * Calculates current stock for all products strictly from the append-only event log.
 * Rule: stock_calculé = dernier comptage (ou inventaire) + somme(arrivages depuis) - somme(ventes bar depuis).
 */
export function calculateAllProductsStock(
  products: StockProduct[],
  events: StockEvent[]
): Record<string, ProductStockSummary> {
  const summaries: Record<string, ProductStockSummary> = {};

  // Initialize summaries
  products.forEach(p => {
    summaries[p.id] = {
      product: p,
      lastCountQty: 0,
      lastCountDate: undefined,
      lastCountAuthor: undefined,
      arrivalsSince: 0,
      salesSince: 0,
      currentStock: 0,
      isLowStock: false,
      isOutOfStock: false,
    };
  });

  // Filter only active events, sort ascending by timestamp
  const activeEvents = events
    .filter(e => e.status !== 'CANCELLED')
    .sort((a, b) => a.timestamp - b.timestamp);

  // Group events by product to reconstruct history
  products.forEach(product => {
    let baselineQty = 0;
    let baselineTimestamp = 0;
    let baselineAuthor: string | undefined = undefined;
    let arrivals = 0;
    let sales = 0;

    // Scan events chronologically
    for (const event of activeEvents) {
      const line = event.lines.find(l => l.productId === product.id);
      if (!line) continue;

      if (event.type === 'INVENTAIRE_OUVERTURE' || event.type === 'COMPTAGE') {
        // Reset point: Stock restarts exactly from counted value
        baselineQty = typeof line.countedQty === 'number' ? line.countedQty : line.baseQuantity;
        baselineTimestamp = event.timestamp;
        baselineAuthor = event.author;
        arrivals = 0;
        sales = 0;
      } else if (event.type === 'ARRIVAGE') {
        if (event.timestamp >= baselineTimestamp) {
          arrivals += line.baseQuantity;
        }
      } else if (event.type === 'VENTES_BAR') {
        if (event.timestamp >= baselineTimestamp) {
          sales += line.baseQuantity;
        }
      }
    }

    const calculatedCurrent = Math.max(0, baselineQty + arrivals - sales);

    summaries[product.id] = {
      product,
      lastCountQty: baselineQty,
      lastCountDate: baselineTimestamp || undefined,
      lastCountAuthor: baselineAuthor,
      arrivalsSince: arrivals,
      salesSince: sales,
      currentStock: calculatedCurrent,
      isLowStock: calculatedCurrent <= product.alertThreshold && calculatedCurrent > 0,
      isOutOfStock: calculatedCurrent === 0,
    };
  });

  return summaries;
}

/**
 * Calculates what the theoretical expected stock was at the exact moment of a count.
 */
export function calculateExpectedStockAt(
  productId: string,
  targetTimestamp: number,
  events: StockEvent[]
): number {
  const activeEvents = events
    .filter(e => e.status !== 'CANCELLED' && e.timestamp < targetTimestamp)
    .sort((a, b) => a.timestamp - b.timestamp);

  let baseline = 0;
  let baselineTime = 0;
  let arrivals = 0;
  let sales = 0;

  for (const event of activeEvents) {
    const line = event.lines.find(l => l.productId === productId);
    if (!line) continue;

    if (event.type === 'INVENTAIRE_OUVERTURE' || event.type === 'COMPTAGE') {
      baseline = typeof line.countedQty === 'number' ? line.countedQty : line.baseQuantity;
      baselineTime = event.timestamp;
      arrivals = 0;
      sales = 0;
    } else if (event.type === 'ARRIVAGE') {
      if (event.timestamp >= baselineTime) {
        arrivals += line.baseQuantity;
      }
    } else if (event.type === 'VENTES_BAR') {
      if (event.timestamp >= baselineTime) {
        sales += line.baseQuantity;
      }
    }
  }

  return Math.max(0, baseline + arrivals - sales);
}

/**
 * Calculates weekly arrival spending (somme des montants FCFA des arrivages de la semaine).
 */
export function calculateWeeklyArrivalSpending(events: StockEvent[]): number {
  const now = new Date();
  const dayOfWeek = (now.getDay() + 6) % 7; // Monday = 0
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0);
  const weekStartTs = startOfWeek.getTime();

  return events
    .filter(e => e.status !== 'CANCELLED' && e.type === 'ARRIVAGE' && e.timestamp >= weekStartTs)
    .reduce((sum, e) => sum + (e.totalAmountFCFA || 0), 0);
}

/**
 * Generates CSV string for the append-only stock journal.
 */
export function exportJournalToCSV(events: StockEvent[]): string {
  const headers = ['ID', 'Type', 'Auteur', 'Date/Heure', 'Statut', 'Détails Lignes', 'Montant FCFA', 'Notes'];
  const rows = events.map(e => {
    const dateStr = new Date(e.timestamp).toLocaleString('fr-FR');
    const linesSummary = e.lines
      .map(l => `${l.productName}: ${l.countedQty ?? l.baseQuantity}`)
      .join(' | ');

    return [
      `"${e.id}"`,
      `"${e.type}"`,
      `"${e.author}"`,
      `"${dateStr}"`,
      `"${e.status}"`,
      `"${linesSummary}"`,
      e.totalAmountFCFA || 0,
      `"${(e.notes || '').replace(/"/g, '""')}"`
    ].join(';');
  });

  return [headers.join(';'), ...rows].join('\n');
}

/**
 * Generates CSV string for the current stock catalog and stock counts.
 */
export function exportStockToCSV(summaries: Record<string, ProductStockSummary>): string {
  const headers = ['ID', 'Nom', 'Emplacement', 'Unité de base', 'Colisage', 'Produit Clé', 'Stock Actuel', 'Seuil Alerte', 'Prix FCFA', 'Alias'];
  const rows = Object.values(summaries).map(s => {
    const p = s.product;
    const colisageStr = p.packageUnit ? `${p.packageUnit.name} (x${p.packageUnit.factor})` : '-';
    return [
      `"${p.id}"`,
      `"${p.name}"`,
      `"${p.location}"`,
      `"${p.baseUnit}"`,
      `"${colisageStr}"`,
      p.isKeyProduct ? 'OUI' : 'NON',
      s.currentStock,
      p.alertThreshold,
      p.price,
      `"${(p.aliases || []).join(', ')}"`
    ].join(';');
  });

  return [headers.join(';'), ...rows].join('\n');
}

/**
 * Generates a clean 2-letter monogram for a product name.
 * e.g. "Flag 65 cl" -> "FL", "Bière BB Lomé (GM)" -> "BB", "Beaufort Lager" -> "BL"
 */
export function getProductMonogram(name: string): string {
  if (!name) return 'PR';
  const cleaned = name.replace(/\(.*?\)/g, '').trim();
  const stopWords = new Set(['cl', 'ml', 'l', 'kg', 'g', 'btle', 'btles', 'de', 'du', 'la', 'le', 'des', 'en', 'd', 'l']);
  const rawWords = cleaned.split(/[\s'-]+/).filter(w => w.length > 0 && !/^\d+/.test(w));
  const words = rawWords.filter(w => !stopWords.has(w.toLowerCase()));
  
  if (words.length >= 2) {
    if (words[0].toLowerCase() === 'bière' && words[1]) {
      if (words[1].length >= 2) return words[1].slice(0, 2).toUpperCase();
      if (words[2]) return (words[1][0] + words[2][0]).toUpperCase();
    }
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  
  return cleaned.slice(0, 2).toUpperCase();
}
