import { describe, it, expect } from 'vitest';
import { itemRows, validateSimplePricingImport, typeAvailabilityText } from './pricingIO';

const types = [{ code: 'city', label: 'Město', default_modifier_pct: 0 }, { code: 'village', label: 'Vesnice', default_modifier_pct: 0 }];
const base = { types, settlements: [], settlementTags: [], exceptions: [], profiles: [] };
const item = (product_id: number, codes: string[] | null) => ({ product_id, availability_type_codes: codes, code: 'x', name: 'Železná zásoba', base_price_copper: 125, category: '', subcategory: '', unit: '', availability_mode: 'EVERYWHERE' as const, profile_code: '' });

describe('zjednodušený export ceníku', () => {
  it('obsahuje jen ID, název, cenu v md a dostupnost', () => {
    expect(itemRows({ ...base, items: [item(1, ['city', 'village'])] })).toEqual([{ ID: 1, 'Název produktu': 'Železná zásoba', 'Základní cena v md': 125, Dostupnost: 'Město; Vesnice' }]);
  });
  it('odmítne ID mimo 1–999999', () => {
    expect(() => itemRows({ ...base, items: [item(1000000, null)] })).toThrow();
  });
  it('prázdná dostupnost znamená nedostupné, null všechny typy', () => {
    expect(typeAvailabilityText([], types)).toBe('Nedostupné');
    expect(typeAvailabilityText(null, types)).toBe('Všechny typy sídel');
  });
  it('import přečte více typů a odmítne neznámý typ', () => {
    const ok = validateSimplePricingImport([{ ID: 7, 'Název produktu': 'Sekera', 'Základní cena v md': 300, Dostupnost: 'Město; Vesnice' }], types);
    expect(ok.items[0].availability_type_codes).toEqual(['city', 'village']);
    const bad = validateSimplePricingImport([{ ID: 8, 'Název produktu': 'Luk', 'Základní cena v md': 10, Dostupnost: 'Hrad' }], types);
    expect(bad.errors).toHaveLength(1);
  });
});
