import { getAttributeBonus } from './gameData';

export function clampHP(value: number, max: number) {
  return Math.max(0, Math.min(Math.max(0, max), Number.isFinite(value) ? Math.floor(value) : 0));
}
export function actualDamage(amount: number, hp: number) {
  return Math.min(Math.max(0, Math.floor(amount || 0)), Math.max(0, hp));
}
export function hpStatus(current: number, max: number) {
  const ratio = max > 0 ? current / max : 0;
  return current <= 0 ? 'dead' : ratio <= .15 ? 'critical' : ratio <= .5 ? 'warning' : 'healthy';
}
export function parseAttack(text: string) {
  const nums = (text.match(/[+-]?\s*\d+/g) || []).map(s => Number(s.replace(/\s/g, '')));
  return nums.length ? { roll: nums[0], bonus: nums.slice(1).reduce((a, b) => a + b, 0) } : { roll: 0, bonus: 0 };
}
export function num(v: string | number) {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? n : 0;
}
export function combatResult(zco: number, defenseRolls: number[], attackRoll: number, attackBonus: number | string, weapon: number) {
  const defense = num(zco) + defenseRolls.reduce((a, b) => a + b, 0);
  const attack = num(attackRoll) + num(attackBonus);
  const diff = attack - defense;
  const damage = diff <= 0 ? 0 : Math.max(0, diff + num(weapon));
  return { defense, attack, diff, damage };
}

/** Melee uses strength bonus, ranged uses dexterity bonus. */
export function combatAttack(m: { attack: number; str: number; dex: number; combatMode?: 'melee' | 'ranged' }) {
  const ranged = m.combatMode === 'ranged';
  const bonus = getAttributeBonus(ranged ? m.dex : m.str);
  return { bonus, total: m.attack + bonus, attribute: ranged ? 'OBR' : 'SÍL' };
}

export interface Gear {
  id: string;
  name: string;
  item_kind: 'melee' | 'ranged' | 'armor' | 'shield' | null;
  weapon_strength: number;
  weapon_damage: number;
  weapon_defense?: number;
  weapon_handedness?: 'one_hand' | 'two_hand' | null;
  armor_defense: number;
}
export type GearChances = Record<string, number>;
export type GearSlot = 'weapon' | 'armor' | 'shield';

export function equalChances(ids: string[]): GearChances {
  if (!ids.length) return {};
  const chance = 100 / ids.length;
  return Object.fromEntries(ids.map(id => [id, chance]));
}

/** Rolls one item from a 0–100 chance map; the unassigned remainder means no item. */
export function pickGear(chances: GearChances, gear: Gear[], slot: GearSlot, rnd = Math.random): Gear | null {
  const kinds = slot === 'weapon' ? ['melee', 'ranged'] : [slot];
  const options = gear
    .filter(g => g.item_kind != null && kinds.includes(g.item_kind) && Number(chances[g.id]) > 0)
    .map(g => ({ gear: g, chance: Math.min(100, Number(chances[g.id])) }));
  let roll = Math.max(0, Math.min(99.999999999, rnd() * 100));
  for (const option of options) {
    roll -= option.chance;
    if (roll < 0) return option.gear;
  }
  return null;
}

/** Picks a weapon by percentage. An empty result means unarmed with the beast's own values. */
export function pickWeapon(chances: GearChances | string[], gear: Gear[], unarmed: { strength: number; damage: number }, rnd = Math.random) {
  const w = pickGear(Array.isArray(chances) ? equalChances(chances) : chances, gear, 'weapon', rnd);
  if (!w) return { name: 'Beze zbraně', strength: unarmed.strength, damage: unarmed.damage, defense: 0, ranged: false, twoHanded: false };
  return {
    name: w.name,
    strength: w.weapon_strength,
    damage: w.weapon_damage,
    defense: w.weapon_defense ?? 0,
    ranged: w.item_kind === 'ranged',
    twoHanded: w.item_kind === 'melee' && w.weapon_handedness === 'two_hand',
  };
}

/** Attack = base + STR/DEX bonus + weapon strength; defense includes all compatible gear. */
export function equippedStats(m: {
  attack: number; defense: number; str: number; dex: number;
  combatMode?: 'melee' | 'ranged'; weaponStrength?: number; weaponDamage?: number;
  weaponDefense?: number; weaponTwoHanded?: boolean; armorDefense?: number; shieldDefense?: number;
}) {
  const atk = combatAttack(m);
  const dexBonus = getAttributeBonus(m.dex);
  const ranged = m.combatMode === 'ranged';
  const shieldDefense = !ranged && !m.weaponTwoHanded ? (m.shieldDefense ?? 0) : 0;
  return {
    attack: atk.total + (m.weaponStrength ?? 0),
    attribute: atk.attribute,
    attrBonus: atk.bonus,
    damage: m.weaponDamage ?? 0,
    defense: m.defense + dexBonus + (m.weaponDefense ?? 0) + (m.armorDefense ?? 0) + shieldDefense,
    dexBonus,
    weaponDefense: m.weaponDefense ?? 0,
    armorDefense: m.armorDefense ?? 0,
    shieldDefense,
  };
}
