import { describe, it, expect } from 'vitest';
import { parseTableText } from '../core/parser';
import { computeTableDiff } from '../core/diffEngine';
import { exportToMarkdown, exportToCsv } from '../core/exporter';
import {
  ecommerceCatalogA,
  ecommerceCatalogB,
  hrDirectoryA,
  hrDirectoryB,
  financeLedgerA,
  financeLedgerB,
} from './fixtures/realisticData';

describe('Real-World Tabular Smoke Tests', () => {
  describe('Dataset 1: E-Commerce Inventory & Catalog (CSV)', () => {
    it('accurately detects price cuts, stock adjustments, removed item, and new arrivals', () => {
      const tA = parseTableText(ecommerceCatalogA, { name: 'catalog_v1.csv' });
      const tB = parseTableText(ecommerceCatalogB, { name: 'catalog_v2.csv' });

      const diff = computeTableDiff(tA, tB, 'sku');

      expect(diff.summary.totalA).toBe(9);
      expect(diff.summary.totalB).toBe(9);
      expect(diff.summary.added).toBe(2); // SKU-1010, SKU-1011
      expect(diff.summary.removed).toBe(2); // SKU-1006, SKU-1009
      expect(diff.summary.changed).toBe(6); // SKU-1001, SKU-1002, SKU-1003, SKU-1004, SKU-1007, SKU-1008
      expect(diff.summary.unchanged).toBe(1); // SKU-1005
      // Let's verify each change:
      // SKU-1001: price 149.99->129.99, stock 45->30 (changed)
      // SKU-1002: title, price 89.50->99.50, stock 12->25 (changed)
      // SKU-1003: price 499->479, stock 8->5, status In Stock->Low Stock (changed)
      // SKU-1004: stock 120->115 (changed)
      // SKU-1005: all equal (unchanged)
      // SKU-1007: title, price 39.99->44.99, stock 18->14 (changed)
      // SKU-1008: stock 300->280 (changed)
      // Total changed: 6, unchanged: 1 (SKU-1005), removed: 2 (SKU-1006, SKU-1009), added: 2 (SKU-1010, SKU-1011)

      const p1 = diff.rows.find(r => r.key === 'SKU-1001');
      expect(p1?.cells['price'].changed).toBe(true);
      expect(p1?.cells['price'].oldValue).toBe('149.99');
      expect(p1?.cells['price'].newValue).toBe('129.99');

      const md = exportToMarkdown(diff, tA, tB);
      expect(md).toContain('`149.99` → `129.99`');
      expect(md).toContain('🟢 Added');
      expect(md).toContain('🔴 Removed');

      const csv = exportToCsv(diff);
      expect(csv).toContain('"CHANGED"');
      expect(csv).toContain('"ADDED"');
      expect(csv).toContain('149.99 → 129.99');
    });
  });

  describe('Dataset 2: HR Employee & Compensation Directory (CSV)', () => {
    it('accurately parses promotions, raises, and department transfers', () => {
      const tA = parseTableText(hrDirectoryA, { name: 'hr_q1.csv' });
      const tB = parseTableText(hrDirectoryB, { name: 'hr_q2.csv' });

      const diff = computeTableDiff(tA, tB, 'emp_id');

      expect(diff.summary.totalA).toBe(6);
      expect(diff.summary.totalB).toBe(6);
      expect(diff.summary.added).toBe(1); // E-207 Grace Hopper
      expect(diff.summary.removed).toBe(1); // E-205 Elena Rostova
      expect(diff.summary.changed).toBe(5); // All 5 remaining employees had promotions or raises
      expect(diff.summary.unchanged).toBe(0);

      const alice = diff.rows.find(r => r.key === 'E-201');
      expect(alice?.cells['title'].oldValue).toBe('Senior Software Engineer');
      expect(alice?.cells['title'].newValue).toBe('Staff Software Engineer');
      expect(alice?.cells['salary'].oldValue).toBe('85000');
      expect(alice?.cells['salary'].newValue).toBe('96000');

      const david = diff.rows.find(r => r.key === 'E-204');
      expect(david?.cells['location'].oldValue).toBe('Munich');
      expect(david?.cells['location'].newValue).toBe('Zurich');
    });
  });

  describe('Dataset 3: Financial Transaction Ledger (TSV)', () => {
    it('accurately detects ledger adjustments, status clears, and new wire transactions', () => {
      const tA = parseTableText(financeLedgerA, { name: 'ledger_may.tsv' });
      const tB = parseTableText(financeLedgerB, { name: 'ledger_june.tsv' });

      expect(tA.delimiter).toBe('\t');
      expect(tB.delimiter).toBe('\t');

      const diff = computeTableDiff(tA, tB, 'tx_id');

      expect(diff.summary.totalA).toBe(5);
      expect(diff.summary.totalB).toBe(5);
      expect(diff.summary.added).toBe(1); // TX-906
      expect(diff.summary.removed).toBe(1); // TX-905
      expect(diff.summary.changed).toBe(2); // TX-902 (AWS amount/note), TX-903 (status Pending -> Cleared)
      expect(diff.summary.unchanged).toBe(2); // TX-901 (Stripe), TX-904 (Google)

      const stripe = diff.rows.find(r => r.key === 'TX-901');
      expect(stripe?.changeType).toBe('unchanged');

      const clientAcme = diff.rows.find(r => r.key === 'TX-903');
      expect(clientAcme?.changeType).toBe('changed');
      expect(clientAcme?.cells['status'].oldValue).toBe('Pending');
      expect(clientAcme?.cells['status'].newValue).toBe('Cleared');
    });
  });
});
