export function clampHP(value: number, max: number) {
  return Math.max(0, Math.min(Math.max(0, max), Number.isFinite(value) ? Math.floor(value) : 0));
}
export function actualDamage(amount: number, hp: number) {
  return Math.min(Math.max(0, Math.floor(amount || 0)), Math.max(0, hp));
}
export function hpStatus(current: number, max: number) {
  const ratio = max > 0 ? current / max : 0;
  return current <= 0 ? 'dead' : ratio <= .15 ? 'critical' : ratio <= .5 ? 'warning' : 'healthy';
}export function parseAttack(text: string) {
  const nums = (text.match(/[+-]?\s*\d+/g) || []).map(s => Number(s.replace(/\s/g, '')));
  return nums.length ? { roll: nums[0], bonus: nums.slice(1).reduce((a, b) => a + b, 0) } : { roll: 0, bonus: 0 };
}
export function num(v: string | number) { const n = Math.floor(Number(v)); return Number.isFinite(n) ? n : 0; }
export function combatResult(zco: number, defenseRolls: number[], attackRoll: number, attackBonus: number, weapon: number) {
  const defense = num(zco) + defenseRolls.reduce((a, b) => a + b, 0);
  const attack = num(attackRoll) + num(attackBonus);
  const diff = attack - defense;
  const damage = diff <= 0 ? 0 : Math.max(0, diff + num(weapon));
  return { defense, attack, diff, damage };
}

import { getAttributeBonus } from './gameData';
/** Melee uses strength bonus, ranged uses dexterity bonus. */
export function combatAttack(m: { attack: number; str: number; dex: number; combatMode?: 'melee' | 'ranged' }) {
  const ranged = m.combatMode === 'ranged';
  const bonus = getAttributeBonus(ranged ? m.dex : m.str);
  return { bonus, total: m.attack + bonus, attribute: ranged ? 'OBR' : 'SÍL' };
}

export interface Gear { id: string; name: string; item_kind: 'melee' | 'ranged' | 'armor' | null; weapon_strength: number; weapon_damage: number; armor_defense: number }
/** Picks one weapon at random from the allowed list; empty list means unarmed with the beast's own values. */
export function pickWeapon(ids: string[], gear: Gear[], unarmed: { strength: number; damage: number }, rnd = Math.random) {
  const pool = gear.filter(g => ids.includes(g.id) && (g.item_kind === 'melee' || g.item_kind === 'ranged'));
  if (!pool.length) return { name: 'Beze zbraně', strength: unarmed.strength, damage: unarmed.damage, ranged: false };
  const w = pool[Math.floor(rnd() * pool.length)];
  return { name: w.name, strength: w.weapon_strength, damage: w.weapon_damage, ranged: w.item_kind === 'ranged' };
}
/** Attack = base + STR (melee) or DEX (ranged) bonus + weapon strength; defense = base + DEX bonus + armor. */
export function equippedStats(m: { attack: number; defense: number; str: number; dex: number; combatMode?: 'melee' | 'ranged'; weaponStrength?: number; weaponDamage?: number; armorDefense?: number }) {
  const atk = combatAttack(m);
  const dexBonus = getAttributeBonus(m.dex);
  return { attack: atk.total + (m.weaponStrength ?? 0), attribute: atk.attribute, attrBonus: atk.bonus, damage: m.weaponDamage ?? 0, defense: m.defense + dexBonus + (m.armorDefense ?? 0), dexBonus };
}
