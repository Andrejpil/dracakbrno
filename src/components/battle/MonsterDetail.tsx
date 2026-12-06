import { useEffect, useState } from 'react';
import { BattleMonster, calculateXP } from '@/lib/gameData';
import { clampHP, equippedStats } from '@/lib/battle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import HPBar from '@/components/HPBar';
import BonusBadge from '@/components/BonusBadge';
import CombatCalculator from './CombatCalculator';
import { Heart, Sword, Skull, Undo2 } from 'lucide-react';

interface Props {
  monster: BattleMonster;
  attacker: string;
  editable: boolean;
  busy: boolean;
  act: (kind: 'attack' | 'heal' | 'correct', amount: number) => Promise<boolean>;
  updateMP: (value: number) => void;
  heroes: { id: string; name: string }[];
  attackerId: string;
  setAttacker: (id: string) => void;
  canUndo: boolean;
  undo: () => void;
}

export default function MonsterDetail({ monster: m, attacker, editable, busy, act, updateMP, heroes, attackerId, setAttacker, canUndo, undo }: Props) {
  const [hp, setHP] = useState(m.currentHP);
  const [amount, setAmount] = useState('');
  const st = equippedStats(m);
  useEffect(() => { setHP(m.currentHP); setAmount(''); }, [m.id, m.currentHP]);
  const submit = async (kind: 'attack' | 'heal') => { if (await act(kind, Number(amount))) setAmount(''); };

  return <section aria-label={`Podrobnosti bestie ${m.name}`} className="h-full min-h-0 min-w-0 overflow-y-auto bg-card xl:overflow-hidden">
    <div className="grid min-h-full grid-cols-1 xl:h-full xl:grid-cols-[minmax(280px,.85fr)_minmax(400px,1.35fr)_minmax(280px,.9fr)]">
      <div className="min-w-0 space-y-3 p-4 xl:overflow-y-auto">
        <div>
          <h3 className="break-words font-display text-xl text-primary">{m.name}</h3>
          <p className="text-sm text-muted-foreground">Úroveň {m.level}{m.is_unique ? ' · Unikátní' : ''} · XP {calculateXP(m.xp_reward, m.level)}</p>
        </div>
        <div className="grid grid-cols-[150px_minmax(0,1fr)] items-center gap-3">
          {m.image_url ? <img src={m.image_url} alt={m.name} width={150} height={150} className="h-[150px] w-[150px] shrink-0 rounded-md object-cover" /> : <div className="flex h-[150px] w-[150px] items-center justify-center rounded-md bg-muted"><Skull size={48} className="text-muted-foreground" /></div>}
          <div className="min-w-0 space-y-2">
            <p className="text-sm">HP <strong>{m.currentHP}/{m.hp}</strong></p>
            <HPBar current={m.currentHP} max={m.hp} />
            <p className="text-sm">Útok <strong className="text-primary">{st.attack}</strong> <span className="text-muted-foreground">({st.damage >= 0 ? '+' : '−'}{Math.abs(st.damage)})</span></p>
            <p className="text-sm">Obrana <strong className="text-primary">{st.defense}</strong></p>
            <p className="text-xs text-muted-foreground">{m.combatMode === 'ranged' ? 'Na dálku · OBR' : 'Na blízko · SÍL'}</p>
            {m.currentHP <= 0 && <p className="flex items-center gap-1 text-hp-dead"><Skull size={16} />Padl</p>}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <BonusBadge label="SÍL" value={m.str} /><BonusBadge label="ODO" value={m.con} /><BonusBadge label="OBR" value={m.dex} /><BonusBadge label="INT" value={m.int} /><BonusBadge label="CHA" value={m.cha} />
        </div>
        <div className="rounded-md border border-border bg-muted/20 p-3 text-xs leading-relaxed text-muted-foreground">
          <p>ZČO {m.defense} + OBR {st.dexBonus} + zbraň {st.weaponDefense} + zbroj {st.armorDefense} + štít {st.shieldDefense}</p>
          <p className="mt-1 break-words text-foreground">{m.weaponName || 'Beze zbraně'}{m.weaponTwoHanded ? ' (obouruční)' : ''}{m.armorName ? ` · ${m.armorName}` : ''}{m.combatMode !== 'ranged' && !m.weaponTwoHanded && m.shieldName ? ` · ${m.shieldName}` : ''}</p>
        </div>
        {m.special && <p className="break-words text-sm text-muted-foreground"><strong className="text-foreground">Speciální:</strong> {m.special}</p>}
        <label className="flex items-center gap-2 text-sm">MP<Input aria-label="Aktuální MP" type="number" min={0} max={m.mp} disabled={!editable || busy} className="w-20" value={m.currentMP} onChange={e => updateMP(Number(e.target.value))} /> / {m.mp}</label>
      </div>

      {editable && <>
        <div className="min-w-0 border-t border-border p-4 xl:overflow-y-auto xl:border-l xl:border-t-0">
          <CombatCalculator zco={st.defense} dead={m.currentHP <= 0} busy={busy} heroes={heroes} attacker={attackerId} setAttacker={setAttacker} apply={d => act('attack', d)} />
        </div>
        <div className="min-w-0 space-y-4 border-t border-border p-4 xl:overflow-y-auto xl:border-l xl:border-t-0">
          <Button variant="outline" className="h-10 w-full" disabled={busy || !canUndo} onClick={undo}><Undo2 size={16} className="mr-2" />Vrátit poslední zranění</Button>
          <section className="space-y-3 rounded-md border border-border p-3">
            <div><h4 className="font-semibold">Zaznamenat poškození</h4><p className="break-words text-sm text-primary">Útočník: {attacker}</p></div>
            <Input aria-label="Poškození HP" type="number" min={1} step={1} value={amount} placeholder="Poškození (HP)" disabled={busy} onChange={e => setAmount(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && Number(amount) > 0 && !busy) void submit('attack'); }} />
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <Button variant="destructive" disabled={busy || Number(amount) <= 0 || !Number.isInteger(Number(amount)) || m.currentHP <= 0} onClick={() => void submit('attack')}><Sword size={16} className="mr-2" />Odečíst poškození</Button>
              <Button variant="secondary" disabled={busy || Number(amount) <= 0 || !Number.isInteger(Number(amount))} onClick={() => void submit('heal')}><Heart size={16} className="mr-2" />Přičíst HP</Button>
            </div>
          </section>
          <section className="space-y-4 rounded-md border border-border p-3">
            <h4 className="font-semibold">Ruční korekce HP</h4>
            <Slider aria-label="Aktuální HP" min={0} max={Math.max(1, m.hp)} step={1} value={[hp]} disabled={busy} onValueChange={v => setHP(v[0])} onValueCommit={v => void act('correct', clampHP(v[0], m.hp))} />
            <div className="flex gap-2"><Input aria-label="Nová hodnota HP" type="number" min={0} max={m.hp} step={1} value={hp} disabled={busy} onChange={e => setHP(clampHP(Number(e.target.value), m.hp))} /><Button variant="outline" disabled={busy || hp === m.currentHP} onClick={() => void act('correct', hp)}>Nastavit HP</Button></div>
          </section>
        </div>
      </>}
    </div>
  </section>;
}
