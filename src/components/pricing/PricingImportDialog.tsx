import { useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { parseImportFile, validateSimplePricingImport, downloadXlsx, type SimplePricingItem } from '@/lib/pricingIO';

interface Props { open: boolean; onOpenChange: (open: boolean) => void; worldId: string; onDone: () => Promise<void> | void }
export default function PricingImportDialog({ open, onOpenChange, worldId, onDone }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ items: SimplePricingItem[]; errors: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [analysedFile, setAnalysedFile] = useState<File | null>(null);
  async function analyse() {
    const file = fileRef.current?.files?.[0]; if (!file) { toast.error('Vyber soubor.'); return; }
    setBusy(true); setPreview(null);
    try {
      const { data: types, error } = await supabase.from('price_location_types').select('code,label').eq('world_id', worldId);
      if (error) throw error;
      const sheets = await parseImportFile(file);
      const result = validateSimplePricingImport(sheets.items, types || []);
      if (!sheets.items.length) result.errors.push('Soubor neobsahuje žádné produkty v listu Ceník.');
      setPreview(result); setAnalysedFile(file);
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Soubor se nepodařilo načíst.'); }
    finally { setBusy(false); }
  }
  async function run() {
    if (!preview || preview.errors.length || analysedFile !== fileRef.current?.files?.[0]) return;
    setBusy(true);
    try {
      // Preserve existing internal codes and extra metadata; identify rows by their world-local product ID.
      for (let offset = 0; offset < preview.items.length; offset += 300) {
        const batch = preview.items.slice(offset, offset + 300);
        const { data: existing, error: readError } = await supabase.from('price_items').select('product_id,code,category,category_id,unit,note').eq('world_id', worldId).in('product_id', batch.map(i => i.product_id));
        if (readError) throw readError;
        const byId = new Map((existing || []).map(i => [i.product_id, i]));
        const { error } = await supabase.from('price_items').upsert(batch.map(i => ({
          ...byId.get(i.product_id), ...i, world_id: worldId,
          code: byId.get(i.product_id)?.code || `produkt-${i.product_id}`,
        })), { onConflict: 'world_id,product_id' });
        if (error) throw error;
      }
      toast.success(`Importováno ${preview.items.length} produktů.`); setPreview(null); onOpenChange(false); await onDone();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Import selhal.'); }
    finally { setBusy(false); }
  }
  async function template() {
    const { data: types, error } = await supabase.from('price_location_types').select('*').eq('world_id', worldId).order('sort_order');
    if (error) { toast.error(error.message); return; }
    await downloadXlsx({ types: types || [], settlements: [], settlementTags: [], exceptions: [], profiles: [], items: [{ product_id: 1, code: 'produkt-1', name: 'Železná zásoba', base_price_copper: 10, availability_type_codes: null, category: '', subcategory: '', unit: '', availability_mode: 'EVERYWHERE', profile_code: '' }] }, 'cenik-sablona.xlsx');
  }
  return <Dialog open={open} onOpenChange={o => { onOpenChange(o); if (!o) setPreview(null); }}>
    <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
      <DialogHeader><DialogTitle>Import ceníku</DialogTitle></DialogHeader>
      <Button size="sm" variant="secondary" onClick={template}>Stáhnout šablonu XLSX</Button>
      <input aria-label="Soubor ceníku" ref={fileRef} type="file" accept=".xlsx,.csv,.zip" className="block w-full text-sm" onChange={() => setPreview(null)} />
      {preview && <div className="space-y-2 text-sm"><p>Produktů: {preview.items.length} · Chyb: {preview.errors.length}</p>{preview.errors.map((e, n) => <p key={n} className="text-destructive">{e}</p>)}</div>}
      <DialogFooter><Button variant="ghost" onClick={() => onOpenChange(false)}>Zavřít</Button><Button variant="secondary" disabled={busy} onClick={analyse}>Zkontrolovat soubor</Button><Button disabled={busy || !preview || !!preview.errors.length} onClick={run}>{busy ? 'Pracuji…' : 'Importovat'}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
