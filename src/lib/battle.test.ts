import { describe, expect, it } from 'vitest';
import { actualDamage, clampHP, hpStatus } from './battle';
describe('Pravidla boje', () => {
  it('zásah 23 do 40 HP odebere 23 HP', () => expect(40 - actualDamage(23, 40)).toBe(17));
  it('plošný zásah 8 + 15 + 23 připíše 46 HP', () => expect([8, 15, 23].reduce((n, v) => n + actualDamage(v, 40), 0)).toBe(46));
  it('nezapočítává přebytečné poškození', () => expect(actualDamage(23, 8)).toBe(8));
  it('HP nejsou záporná', () => expect(clampHP(-5, 40)).toBe(0));
  it('HP nepřekročí maximum', () => expect(clampHP(50, 40)).toBe(40));
  it('korekce po jednom HP', () => expect(clampHP(23.7, 40)).toBe(23));
  it('mrtvá bestie je šedá', () => expect(hpStatus(0, 40)).toBe('dead'));
  it('kritický stav do 15 procent', () => expect(hpStatus(6, 40)).toBe('critical'));
  it('nízký stav do 50 procent', () => expect(hpStatus(20, 40)).toBe('warning'));
  it('zdravá bestie nad 50 procent', () => expect(hpStatus(21, 40)).toBe('healthy'));
});import { combatResult, parseAttack } from './battle';
describe('Bojová kalkulačka', () => {
  it('hod obrany 6+6+6+2 se ZČO 8 dá obranu 28', () => expect(combatResult(8, [6, 6, 6, 2], 0, 0, 0).defense).toBe(28));
  it('bez hodu obrany platí jen ZČO', () => expect(combatResult(8, [], 0, 0, 0).defense).toBe(8));
  it('útok „15 +3“ je 18', () => { const a = parseAttack('15 +3'); expect(a.roll + a.bonus).toBe(18); });
  it('vzorový příklad dá zranění 5', () => expect(combatResult(8, [6, 2], 15, 3, 3).damage).toBe(5));
  it('rozdíl 0 nebo méně = žádné zranění i se zbraní', () => expect(combatResult(8, [6, 2], 10, 6, 5).damage).toBe(0));
  it('záporný modifikátor nesníží zranění pod 0', () => expect(combatResult(8, [], 10, 0, -5).damage).toBe(0));
});

import { combatAttack } from './battle';
describe('druh boje bestie', () => {
  it('na blízko přičítá bonus síly', () => { expect(combatAttack({ attack: 5, str: 14, dex: 8, combatMode: 'melee' }).total).toBe(7); });
  it('na dálku přičítá bonus obratnosti', () => { expect(combatAttack({ attack: 5, str: 14, dex: 8, combatMode: 'ranged' }).total).toBe(4); });
  it('bez volby se počítá boj na blízko', () => { expect(combatAttack({ attack: 0, str: 13, dex: 20 }).total).toBe(1); });
});

import { equippedStats, pickWeapon } from './battle';
describe('výbava bestie', () => {
  const gear = [{ id: 'm', name: 'Široký meč', item_kind: 'melee' as const, weapon_strength: 5, weapon_damage: 0, armor_defense: 0 }, { id: 'l', name: 'Luk', item_kind: 'ranged' as const, weapon_strength: 3, weapon_damage: 1, armor_defense: 0 }];
  it('SÍL 13 + široký meč 5 dá útok 6 a zranění 0', () => { const w = pickWeapon(['m'], gear, { strength: 0, damage: 0 }); expect(equippedStats({ attack: 0, defense: 0, str: 13, dex: 11, weaponStrength: w.strength, weaponDamage: w.damage })).toMatchObject({ attack: 6, damage: 0 }); });
  it('OBR 11 bez zbroje dá obranu 0', () => expect(equippedStats({ attack: 0, defense: 0, str: 13, dex: 11 }).defense).toBe(0));
  it('střelecká zbraň počítá bonus obratnosti', () => { const w = pickWeapon(['l'], gear, { strength: 0, damage: 0 }); expect(w.ranged).toBe(true); expect(equippedStats({ attack: 0, defense: 0, str: 20, dex: 14, combatMode: 'ranged', weaponStrength: w.strength }).attack).toBe(5); });
  it('bez zbraní platí hodnoty beze zbraně', () => expect(pickWeapon([], gear, { strength: 1, damage: -2 })).toMatchObject({ name: 'Beze zbraně', strength: 1, damage: -2 }));
  it('losuje jen z povolených zbraní', () => expect(pickWeapon(['l'], gear, { strength: 0, damage: 0 }, () => 0).name).toBe('Luk'));
});
