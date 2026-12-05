import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { typeAvailabilityText } from '@/lib/pricingIO';
import { computePrice, formatCopper, effectiveLocationPct } from '@/lib/pricing';
import type { AvailabilityProfile, PriceCategory, PriceItem, PriceLocation, PriceLocationType } from './types';
import type { TagIndex } from '@/lib/availability';

interface Props {
  open: boolean; onOpenChange: (open: boolean) => void; worldId: string; item: PriceItem | null;
  locations: PriceLocation[]; types: PriceLocationType[]; categories: PriceCategory[];
  profiles: AvailabilityProfile[]; tagIdx: TagIndex; econMod: number; onSaved: () => Promise<void> | void;
}
export default function ItemEditorDialog({ open, onOpenChange, worldId, item, locations, types, econMod, onSaved }: Props) {
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [price, setPrice] = useState('0');
  const [codes, setCodes] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<'' | 'melee' | 'ranged' | 'armor' | 'shield'>('');
  const [wStr, setWStr] = useState('0'); const [wDmg, setWDmg] = useState('0'); const [wDef, setWDef] = useState('0'); const [aDef, setADef] = useState('0');
  const [handedness, setHandedness] = useState<'one_hand' | 'two_hand'>('one_hand');
  useEffect(() => {
    if (!open) return;
    setName(item?.name || ''); setId(item ? String(item.product_id) : '');
    setPrice(String(item?.base_price_copper ?? 0)); setCodes(item?.availability_type_codes ?? null);
    setKind(item?.item_kind ?? ''); setWStr(String(item?.weapon_strength ?? 0)); setWDmg(String(item?.weapon_damage ?? 0)); setWDef(String(item?.weapon_defense ?? 0)); setADef(String(item?.armor_defense ?? 0)); setHandedness(item?.weapon_handedness ?? 'one_hand');
  }, [open, item]);
  const available = locations.filter(l => codes == null || codes.includes(l.type_code || l.type));
  const typesByCode = Object.fromEntries(types.map(t => [t.code, t]));
  async function save() {
    const productId = id.trim() ? Number(id) : null;
    if (productId != null && (!Number.isInteger(productId) || productId < 1 || productId > 999999)) {
      toast.error('ID musí být v rozsahu 1–999999.'); return;
    }
    if (!name.trim()) { toast.error('Vyplň název produktu.'); return; }
    if (!price.trim() || !Number.isInteger(Number(price)) || Number(price) < 0) { toast.error('Cena musí být celé nezáporné číslo v md.'); return; }
    setBusy(true);
    try {
      const weapon = kind === 'melee' || kind === 'ranged';
      const payload = { world_id: worldId, product_id: productId, name: name.trim(), base_price_copper: Number(price), availability_type_codes: codes, item_kind: kind || null, weapon_strength: weapon ? Math.trunc(Number(wStr) || 0) : 0, weapon_damage: weapon ? Math.trunc(Number(wDmg) || 0) : 0, weapon_defense: weapon ? Math.trunc(Number(wDef) || 0) : 0, weapon_handedness: kind === 'melee' ? handedness : 'one_hand', armor_defense: kind === 'armor' || kind === 'shield' ? Math.trunc(Number(aDef) || 0) : 0 };
      const result = item
        ? await supabase.from('price_items').update(payload).eq('id', item.id).eq('world_id', worldId)
        : await supabase.from('price_items').insert({ ...payload, code: `produkt-${crypto.randomUUID()}` });
      if (result.error) throw result.error;
      toast.success('Produkt uložen.'); onOpenChange(false); await onSaved();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Uložení selhalo; zkontroluj, zda ID není obsazené.'); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
      <DialogHeader><DialogTitle>{item ? 'Upravit produkt' : 'Nový produkt'}</DialogTitle></DialogHeader>
      <div className="space-y-4">
        <div className="grid grid-cols-[100px_minmax(0,1fr)] gap-3">
          <div><Label htmlFor="product-id">ID</Label><Input id="product-id" type="number" min={1} max={999999} placeholder="Automaticky" value={id} onChange={e => setId(e.target.value)} /></div>
          <div><Label htmlFor="product-name">Název produktu</Label><Input id="product-name" value={name} onChange={e => setName(e.target.value)} /></div>
        </div>
        <div><Label htmlFor="product-price">Základní cena v md / kus</Label><Input id="product-price" type="number" min={0} step={1} value={price} onChange={e => setPrice(e.target.value)} /><span className="text-xs text-muted-foreground">{formatCopper(Number(price) || 0)} · 10 md = 1 st · 10 st = 1 zl</span></div>
        <fieldset className="space-y-3"><legend className="text-sm font-medium mb-2">Výbava pro bestie</legend>
          <select aria-label="Druh výbavy" className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={kind} onChange={e => setKind(e.target.value as typeof kind)}>
            <option value="">Není výbava</option><option value="melee">Zbraň na blízko (bonus SÍL)</option><option value="ranged">Střelecká zbraň (bonus OBR)</option><option value="armor">Zbroj</option><option value="shield">Štít</option>
          </select>
          {(kind === 'melee' || kind === 'ranged') && <>
            <div className="grid grid-cols-3 gap-3"><div><Label htmlFor="w-str">Síla zbraně</Label><Input id="w-str" type="number" step={1} value={wStr} onChange={e => setWStr(e.target.value)} /></div><div><Label htmlFor="w-dmg">Zranění</Label><Input id="w-dmg" type="number" step={1} value={wDmg} onChange={e => setWDmg(e.target.value)} /></div><div><Label htmlFor="w-def">Obrana zbraně</Label><Input id="w-def" type="number" step={1} value={wDef} onChange={e => setWDef(e.target.value)} /></div></div>
            {kind === 'melee' && <div><Label htmlFor="w-handedness">Držení zbraně</Label><select id="w-handedness" className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={handedness} onChange={e => setHandedness(e.target.value as typeof handedness)}><option value="one_hand">Jednoruční — může mít štít</option><option value="two_hand">Obouruční — bez štítu</option></select></div>}
            {kind === 'ranged' && <p className="text-xs text-muted-foreground">Se střeleckou zbraní bestie nepoužije štít.</p>}
          </>}
          {(kind === 'armor' || kind === 'shield') && <div><Label htmlFor="a-def">{kind === 'armor' ? 'Obrana zbroje' : 'Obrana štítu'}</Label><Input id="a-def" type="number" step={1} value={aDef} onChange={e => setADef(e.target.value)} /></div>}
        </fieldset>
        <fieldset className="space-y-2"><legend className="text-sm font-medium mb-2">Dostupnost — typy sídel</legend>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={codes == null} onCheckedChange={v => setCodes(v ? null : [])} />Všechny typy sídel</label>
          <div className="grid grid-cols-2 gap-2">
            {types.map(t => <label key={t.code} className="flex items-center gap-2 text-sm"><Checkbox checked={codes == null || codes.includes(t.code)} onCheckedChange={v => setCodes(prev => { const current = prev ?? types.map(t => t.code); return v ? [...new Set([...current, t.code])] : current.filter(c => c !== t.code); })} />{t.label}</label>)}
          </div>
          <p className="text-xs text-muted-foreground">{typeAvailabilityText(codes, types)} · {available.length} sídel</p>
        </fieldset>
        <div className="flex flex-wrap gap-2 text-xs">{available.slice(0, 8).map(l => <span key={l.id} className="text-muted-foreground">{l.name}: {formatCopper(computePrice({ basePriceCopper: Number(price) || 0, locationModifierPct: effectiveLocationPct(l, typesByCode), economyModifierPct: econMod }).final)}</span>)}</div>
      </div>
      <DialogFooter><Button variant="ghost" onClick={() => onOpenChange(false)}>Zrušit</Button><Button disabled={busy} onClick={save}>{busy ? 'Ukládám…' : 'Uložit'}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
