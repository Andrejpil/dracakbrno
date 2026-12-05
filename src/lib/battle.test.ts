import { describe, expect, it } from 'vitest';
import { actualDamage, clampHP, hpStatus, combatResult, parseAttack, combatAttack, equippedStats, pickWeapon, pickGear, equalChances, type Gear } from './battle';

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
});

describe('Bojová kalkulačka', () => {
  it('hod obrany 6+6+6+2 se ZČO 8 dá obranu 28', () => expect(combatResult(8, [6, 6, 6, 2], 0, 0, 0).defense).toBe(28));
  it('bez hodu obrany platí jen ZČO', () => expect(combatResult(8, [], 0, 0, 0).defense).toBe(8));
  it('útok „15 +3“ je 18', () => { const a = parseAttack('15 +3'); expect(a.roll + a.bonus).toBe(18); });
  it('vzorový příklad dá zranění 5', () => expect(combatResult(8, [6, 2], 15, 3, 3).damage).toBe(5));
  it('rozdíl 0 nebo méně = žádné zranění i se zbraní', () => expect(combatResult(8, [6, 2], 10, 6, 5).damage).toBe(0));
  it('záporný modifikátor nesníží zranění pod 0', () => expect(combatResult(8, [], 10, 0, -5).damage).toBe(0));
});

describe('druh boje bestie', () => {
  it('na blízko přičítá bonus síly', () => expect(combatAttack({ attack: 5, str: 14, dex: 8, combatMode: 'melee' }).total).toBe(7));
  it('na dálku přičítá bonus obratnosti', () => expect(combatAttack({ attack: 5, str: 14, dex: 8, combatMode: 'ranged' }).total).toBe(4));
  it('bez volby se počítá boj na blízko', () => expect(combatAttack({ attack: 0, str: 13, dex: 20 }).total).toBe(1));
});

const sword: Gear = { id: 'm', name: 'Široký meč', item_kind: 'melee', weapon_strength: 5, weapon_damage: 0, weapon_defense: 1, weapon_handedness: 'one_hand', armor_defense: 0 };
const bow: Gear = { id: 'l', name: 'Luk', item_kind: 'ranged', weapon_strength: 3, weapon_damage: 1, weapon_defense: 0, armor_defense: 0 };
const twoHanded: Gear = { ...sword, id: 'o', name: 'Obouruční meč', weapon_handedness: 'two_hand' };
const armor: Gear = { id: 'z', name: 'Kroužková zbroj', item_kind: 'armor', weapon_strength: 0, weapon_damage: 0, armor_defense: 3 };
const shield: Gear = { id: 's', name: 'Štít', item_kind: 'shield', weapon_strength: 0, weapon_damage: 0, armor_defense: 1 };
const gear = [sword, bow, twoHanded, armor, shield];

describe('vážená výbava bestie', () => {
  it('SÍL 13 + široký meč 5 dá útok 6 a zranění 0', () => { const w = pickWeapon(['m'], gear, { strength: 0, damage: 0 }); expect(equippedStats({ attack: 0, defense: 0, str: 13, dex: 11, weaponStrength: w.strength, weaponDamage: w.damage })).toMatchObject({ attack: 6, damage: 0 }); });
  it('OBR 11 bez zbroje dá obranu 0', () => expect(equippedStats({ attack: 0, defense: 0, str: 13, dex: 11 }).defense).toBe(0));
  it('střelecká zbraň počítá bonus obratnosti', () => { const w = pickWeapon(['l'], gear, { strength: 0, damage: 0 }); expect(w.ranged).toBe(true); expect(equippedStats({ attack: 0, defense: 0, str: 20, dex: 14, combatMode: 'ranged', weaponStrength: w.strength }).attack).toBe(5); });
  it('bez zbraní platí hodnoty beze zbraně', () => expect(pickWeapon([], gear, { strength: 1, damage: -2 })).toMatchObject({ name: 'Beze zbraně', strength: 1, damage: -2 }));
  it('losuje jen z povolených zbraní', () => expect(pickWeapon(['l'], gear, { strength: 0, damage: 0 }, () => 0).name).toBe('Luk'));
  it('1 % zbraň X, 10 % zbraň Y a zbytek beze zbraně', () => {
    const chances = { m: 1, l: 10 };
    expect(pickGear(chances, gear, 'weapon', () => 0.005)?.id).toBe('m');
    expect(pickGear(chances, gear, 'weapon', () => 0.05)?.id).toBe('l');
    expect(pickGear(chances, gear, 'weapon', () => 0.5)).toBeNull();
  });
  it('starý seznam zbraní rozdělí celých 100 %', () => expect(equalChances(['m', 'l'])).toEqual({ m: 50, l: 50 }));
});

describe('obrana z výbavy', () => {
  it('obratnost 0 + meč +1 + štít +1 dá obranu +2', () => expect(equippedStats({ attack: 0, defense: 0, str: 13, dex: 11, weaponDefense: 1, shieldDefense: 1 }).defense).toBe(2));
  it('zbroj se přičte k obraně zbraně a štítu', () => expect(equippedStats({ attack: 0, defense: 0, str: 13, dex: 11, weaponDefense: 1, armorDefense: 3, shieldDefense: 1 }).defense).toBe(5));
  it('obouruční zbraň vyloučí štít', () => expect(equippedStats({ attack: 0, defense: 0, str: 13, dex: 11, weaponDefense: 1, weaponTwoHanded: true, shieldDefense:1 }).defense).toBe(1));
  it('střelecká zbraň vyloučí štít, ale ne vlastní obranu zbraně', () => expect(equippedStats({ attack: 0, defense: 0, str: 13, dex: 11, combatMode: 'ranged', weaponDefense: 1, shieldDefense: 1 }).defense).toBe(1));
});
