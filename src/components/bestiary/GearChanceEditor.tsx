import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { formatBonus } from '@/lib/gameData';
import type { Gear, GearChances } from '@/lib/battle';

interface Props {
  title: string;
  emptyLabel: string;
  items: Gear[];
  chances: GearChances;
  onChange: (chances: GearChances) => void;
}

function description(item: Gear) {
  if (item.item_kind === 'melee' || item.item_kind === 'ranged') {
    const handed = item.item_kind === 'melee' ? (item.weapon_handedness === 'two_hand' ? 'obouruční' : 'jednoruční') : 'střelecká';
    return `${handed} · síla ${formatBonus(item.weapon_strength)} · zranění ${formatBonus(item.weapon_damage)} · obrana ${formatBonus(item.weapon_defense ?? 0)}`;
  }
  return `obrana ${formatBonus(item.armor_defense)}`;
}

export default function GearChanceEditor({ title, emptyLabel, items, chances, onChange }: Props) {
  const total = Object.values(chances).reduce((sum, value) => sum + (Number(value) || 0), 0);
  const roundedTotal = Math.round(total * 100) / 100;
  const invalid = total > 100.0001 || Object.values(chances).some(value => !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100);
  const setChance = (id: string, chance: number) => {
    const next = { ...chances };
    if (chance > 0) next[id] = chance;
    else delete next[id];
    onChange(next);
  };
  return <fieldset className="rounded-md border border-border p-2 space-y-2">
    <legend className="px-1 text-sm font-bold text-muted-foreground">{title}</legend>
    <div className="flex justify-between text-xs text-muted-foreground">
      <span>Přiděleno {roundedTotal} % ze 100 %</span>
      <span>{emptyLabel} {Math.max(0, Math.round((100 - roundedTotal) * 100) / 100)} %</span>
    </div>
    {!items.length && <p className="text-xs text-muted-foreground">V Ceníku není žádná položka této kategorie.</p>}
    <div className="max-h-48 overflow-y-auto space-y-1">
      {items.map(item => {
        const chance = Number(chances[item.id]) || 0;
        return <div key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)_76px] items-center gap-2 rounded px-1 py-1 hover:bg-muted/30">
          <Checkbox aria-label={`Povolit: ${item.name}`} checked={chance > 0} onCheckedChange={checked => setChance(item.id, checked ? Math.max(1, chance) : 0)} />
          <label className="min-w-0 text-sm" title={description(item)}><span className="block truncate">{item.name}</span><span className="block truncate text-xs text-muted-foreground">{description(item)}</span></label>
          <div className="relative"><Input aria-label={`${title}: ${item.name} v procentech`} aria-invalid={chance < 0 || chance > 100} type="number" min={0} max={100} step={0.1} disabled={chance <= 0} className="h-8 pr-5 text-right" value={chance} onChange={event => setChance(item.id, Number(event.target.value))} /><span className="pointer-events-none absolute right-1.5 top-2 text-xs text-muted-foreground">%</span></div>
        </div>;
      })}
    </div>
    {invalid && <p role="alert" className="text-xs text-destructive">Procenta musí být od 0 do 100 a jejich součet nesmí překročit 100 %.</p>}
  </fieldset>;
}
