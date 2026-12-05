import { useState, useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorld } from '@/contexts/WorldContext';
import { pickGear, pickWeapon, type Gear } from '@/lib/battle';

import {
  Hero, Monster, BattleMonster, XPRecord, Race,
  createHero, createMonster, calculateHP, calculateXP, getHeroLevel, randInRange,
} from '@/lib/gameData';

export function useGameState() {
  const { user } = useAuth();
  const { activeWorldId } = useWorld();
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [battleMonsters, setBattleMonsters] = useState<BattleMonster[]>([]);
  const [monsterKills, setMonsterKills] = useState<Record<string, number>>({});
  const [xpArchive, setXPArchive] = useState<Record<string, XPRecord[]>>({});
  const [loading, setLoading] = useState(true);
  const activeWorldRef = useRef(activeWorldId);
  activeWorldRef.current = activeWorldId;
  const heroLevelsRef = useRef<Record<string, number>>({});
  const [levelUpQueue, setLevelUpQueue] = useState<{ heroName: string; level: number }[]>([]);

  // Load all data from Supabase on user change
  useEffect(() => {
    if (!user || !activeWorldId) {
      setHeroes([]); setMonsters([]); setBattleMonsters([]);
      setMonsterKills({}); setXPArchive({}); setLoading(false);
      return;
    }
    setHeroes([]); setMonsters([]); setBattleMonsters([]);
    setMonsterKills({}); setXPArchive({}); setLevelUpQueue([]);
    void loadAll();

    // Realtime: keep battle_monsters in sync (so beasts added via Map appear in Boj instantly)
    const ch = supabase
      .channel(`game-data-${activeWorldId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'battle_monsters', filter: `world_id=eq.${activeWorldId}` }, payload => {
        if (activeWorldRef.current !== activeWorldId) return;
        if (payload.eventType === 'INSERT') {
          const b: any = payload.new;
          setBattleMonsters(prev => prev.some(x => x.id === b.id) ? prev : [...prev, {
            id: b.id, battleId: b.battle_id, name: b.name,
            str: b.str, con: b.con, dex: b.dex, int: b.int, cha: b.cha,
            hp: b.hp, mp: b.mp, attack: b.attack, defense: b.defense,
            xp_reward: b.xp_reward, special: b.special,
            currentHP: b.current_hp, currentMP: b.current_mp, killedBy: b.killed_by, combatMode: b.combat_mode ?? 'melee', weaponName: b.weapon_name ?? '', weaponStrength: b.weapon_strength ?? 0, weaponDamage: b.weapon_damage ?? 0, weaponDefense: b.weapon_defense ?? 0, weaponTwoHanded: b.weapon_two_handed ?? false, armorName: b.armor_name ?? '', armorDefense: b.armor_defense ?? 0, shieldName: b.shield_name ?? '', shieldDefense: b.shield_defense ?? 0,
            is_unique: b.is_unique ?? false, level: b.level ?? 1, image_url: b.image_url ?? '',
          }]);
        } else if (payload.eventType === 'UPDATE') {
          const b: any = payload.new;
          setBattleMonsters(prev => prev.map(x => x.id === b.id ? {
            ...x, currentHP: b.current_hp, currentMP: b.current_mp,
            hp: b.hp, killedBy: b.killed_by, name: b.name, level: b.level ?? x.level, combatMode: b.combat_mode ?? x.combatMode,
          } : x));
        } else if (payload.eventType === 'DELETE') {
          const b: any = payload.old;
          setBattleMonsters(prev => prev.filter(x => x.id !== b.id));
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, activeWorldId]);


  async function loadAll(notify = false) {
    const worldId = activeWorldId;
    if (!worldId) return;
    setLoading(true);
    const [hRes, mRes, bmRes, mkRes, xpRes] = await Promise.all([
      supabase.from('heroes').select('*').eq('world_id', activeWorldId ?? '').order('created_at'),
      supabase.from('monsters').select('*').eq('world_id', activeWorldId ?? '').order('created_at'),
      supabase.from('battle_monsters').select('*').eq('world_id', activeWorldId ?? '').order('created_at'),
      supabase.from('monster_kills').select('*').eq('world_id', activeWorldId ?? ''),
      supabase.from('xp_archive').select('*').eq('world_id', activeWorldId ?? '').order('created_at'),
    ]);
    if (activeWorldRef.current !== worldId) return;
    const loadError = hRes.error || mRes.error || bmRes.error || mkRes.error || xpRes.error;
    if (loadError) { setLoading(false); throw loadError; }

    const loadedHeroes = (hRes.data || []).map((h: any) => ({
      id: h.id, name: h.name, race: h.race as Race, profession: h.profession,
      specialization: h.specialization, experience: h.experience,
      kills: h.kills, totalDamage: h.total_damage,
      good_trait: h.good_trait ?? null, bad_trait: h.bad_trait ?? null,
      is_admin: !!h.is_admin,
    }));
    // Store initial levels (no notification on load)
    const levels: Record<string, number> = {};
    loadedHeroes.forEach((h: Hero) => { levels[h.id] = getHeroLevel(h.experience); });
    if (notify) checkLevelUps(loadedHeroes);
    else heroLevelsRef.current = levels;
    setHeroes(loadedHeroes);

    setMonsters((mRes.data || []).map((m: any) => ({
      id: m.id, name: m.name, str: m.str, con: m.con, dex: m.dex,
      int: m.int, cha: m.cha, hp: m.hp, mp: m.mp, attack: m.attack,
      defense: m.defense, xp_reward: m.xp_reward, special: m.special,
      is_unique: m.is_unique ?? false, image_url: m.image_url ?? '',
      str_min: m.str_min ?? m.str, str_max: m.str_max ?? m.str,
      con_min: m.con_min ?? m.con, con_max: m.con_max ?? m.con,
      dex_min: m.dex_min ?? m.dex, dex_max: m.dex_max ?? m.dex,
      int_min: m.int_min ?? m.int, int_max: m.int_max ?? m.int,
      cha_min: m.cha_min ?? m.cha, cha_max: m.cha_max ?? m.cha,
      hp_multiplier: m.hp_multiplier ?? 1.0,
      weapon_chances: m.weapon_chances ?? {}, armor_chances: m.armor_chances ?? {}, shield_chances: m.shield_chances ?? {},
      unarmed_strength: m.unarmed_strength ?? 0, unarmed_damage: m.unarmed_damage ?? 0,
    })));

    setBattleMonsters((bmRes.data || []).map((b: any) => ({
      id: b.id, battleId: b.battle_id, name: b.name,
      str: b.str, con: b.con, dex: b.dex, int: b.int, cha: b.cha,
      hp: b.hp, mp: b.mp, attack: b.attack, defense: b.defense,
      xp_reward: b.xp_reward, special: b.special,
      currentHP: b.current_hp, currentMP: b.current_mp, killedBy: b.killed_by, combatMode: b.combat_mode ?? 'melee', weaponName: b.weapon_name ?? '', weaponStrength: b.weapon_strength ?? 0, weaponDamage: b.weapon_damage ?? 0, weaponDefense: b.weapon_defense ?? 0, weaponTwoHanded: b.weapon_two_handed ?? false, armorName: b.armor_name ?? '', armorDefense: b.armor_defense ?? 0, shieldName: b.shield_name ?? '', shieldDefense: b.shield_defense ?? 0,
      is_unique: b.is_unique ?? false, level: b.level ?? 1, image_url: (b as any).image_url ?? '',
    })));

    const kills: Record<string, number> = {};
    (mkRes.data || []).forEach((k: any) => { kills[k.monster_name] = k.count; });
    setMonsterKills(kills);

    const archive: Record<string, XPRecord[]> = {};
    (xpRes.data || []).forEach((x: any) => {
      if (!archive[x.hero_id]) archive[x.hero_id] = [];
      archive[x.hero_id].push({ amount: x.amount, note: x.note, id: x.id });
    });
    setXPArchive(archive);
    setLoading(false);
  }

  // Check for level-ups and queue dialog
  function checkLevelUps(updatedHeroes: Hero[]) {
    const newLevelUps: { heroName: string; level: number }[] = [];
    updatedHeroes.forEach(h => {
      const oldLevel = heroLevelsRef.current[h.id] || 1;
      const newLevel = getHeroLevel(h.experience);
      if (newLevel > oldLevel) {
        newLevelUps.push({ heroName: h.name, level: newLevel });
      }
      heroLevelsRef.current[h.id] = newLevel;
    });
    if (newLevelUps.length > 0) {
      setLevelUpQueue(prev => [...prev, ...newLevelUps]);
    }
  }

  const dismissLevelUp = useCallback(() => {
    setLevelUpQueue(prev => prev.slice(1));
  }, [activeWorldId]);

  // Hero CRUD
  const addHero = useCallback(async (data: Omit<Hero, 'id' | 'kills' | 'totalDamage'>) => {
    if (!user || !activeWorldId) return;
    const { data: row, error } = await supabase.from('heroes').insert({
      user_id: user.id, world_id: activeWorldId, name: data.name, race: data.race,
      profession: data.profession, specialization: data.specialization,
      experience: data.experience,
      good_trait: data.good_trait ?? null,
      bad_trait: data.bad_trait ?? null,
      is_admin: data.is_admin ?? false,
    } as any).select().single();
    if (error) throw error;
    if (activeWorldRef.current !== activeWorldId) return;
    if (row) setHeroes(prev => [...prev, { id: row.id, name: row.name, race: row.race as Race, profession: row.profession, specialization: row.specialization, experience: row.experience, kills: row.kills, totalDamage: row.total_damage, good_trait: (row as any).good_trait ?? null, bad_trait: (row as any).bad_trait ?? null, is_admin: !!(row as any).is_admin }]);
  }, [user, activeWorldId]);

  const editHero = useCallback(async (id: string, data: Partial<Hero>) => {
    const update: any = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.race !== undefined) update.race = data.race;
    if (data.profession !== undefined) update.profession = data.profession;
    if (data.specialization !== undefined) update.specialization = data.specialization;
    if (data.experience !== undefined) update.experience = data.experience;
    if (data.kills !== undefined) update.kills = data.kills;
    if (data.totalDamage !== undefined) update.total_damage = data.totalDamage;
    if (data.good_trait !== undefined) update.good_trait = data.good_trait;
    if (data.bad_trait !== undefined) update.bad_trait = data.bad_trait;
    if (data.is_admin !== undefined) update.is_admin = data.is_admin;
    await supabase.from('heroes').update(update).eq('id', id).eq('world_id', activeWorldId ?? '');
    setHeroes(prev => prev.map(h => h.id === id ? { ...h, ...data } : h));
  }, [activeWorldId]);

  const deleteHero = useCallback(async (id: string) => {
    await supabase.from('heroes').delete().eq('id', id).eq('world_id', activeWorldId ?? '');
    setHeroes(prev => prev.filter(h => h.id !== id));
    // xp_archive cascades automatically
    setXPArchive(prev => { const a = { ...prev }; delete a[id]; return a; });
  }, [activeWorldId]);

  // Monster CRUD
  function monsterToDb(data: Partial<Monster>): any {
    const out: any = { ...data };
    return out;
  }

  const addMonster = useCallback(async (data: Omit<Monster, 'id'>) => {
    if (!user || !activeWorldId) return;
    const { data: row, error } = await supabase.from('monsters').insert({
      user_id: user.id, ...monsterToDb(data), world_id: activeWorldId,
    }).select().single();
    if (error) throw error;
    if (activeWorldRef.current !== activeWorldId) return;
    if (row) setMonsters(prev => [...prev, {
      id: row.id, name: row.name, str: row.str, con: row.con, dex: row.dex, int: row.int, cha: row.cha,
      hp: row.hp, mp: row.mp, attack: row.attack, defense: row.defense, xp_reward: row.xp_reward, special: row.special,
      is_unique: (row as any).is_unique ?? false, image_url: (row as any).image_url ?? '',
      str_min: (row as any).str_min ?? row.str, str_max: (row as any).str_max ?? row.str,
      con_min: (row as any).con_min ?? row.con, con_max: (row as any).con_max ?? row.con,
      dex_min: (row as any).dex_min ?? row.dex, dex_max: (row as any).dex_max ?? row.dex,
      int_min: (row as any).int_min ?? row.int, int_max: (row as any).int_max ?? row.int,
      cha_min: (row as any).cha_min ?? row.cha, cha_max: (row as any).cha_max ?? row.cha,
      hp_multiplier: (row as any).hp_multiplier ?? 1.0,
      weapon_chances: (row as any).weapon_chances ?? {}, armor_chances: (row as any).armor_chances ?? {}, shield_chances: (row as any).shield_chances ?? {},
      unarmed_strength: (row as any).unarmed_strength ?? 0, unarmed_damage: (row as any).unarmed_damage ?? 0,
    }]);
  }, [user, activeWorldId]);

  const editMonster = useCallback(async (id: string, data: Partial<Monster>) => {
    await supabase.from('monsters').update(monsterToDb(data)).eq('id', id).eq('world_id', activeWorldId ?? '');
    setMonsters(prev => prev.map(m => m.id === id ? { ...m, ...data } : m));
  }, [activeWorldId]);

  const deleteMonster = useCallback(async (id: string) => {
    await supabase.from('monsters').delete().eq('id', id).eq('world_id', activeWorldId ?? '');
    setMonsters(prev => prev.filter(m => m.id !== id));
  }, [activeWorldId]);

  // Loads gear once, then rolls an independent weapon, armor and shield for each battle instance.
  const rollGear = useCallback(async (m: Pick<Monster, 'weapon_chances' | 'armor_chances' | 'shield_chances' | 'unarmed_strength' | 'unarmed_damage'>) => {
    const weaponChances = m.weapon_chances ?? {};
    const armorChances = m.armor_chances ?? {};
    const shieldChances = m.shield_chances ?? {};
    const ids = [...new Set([...Object.keys(weaponChances), ...Object.keys(armorChances), ...Object.keys(shieldChances)])];
    const { data, error } = ids.length
      ? await supabase.from('price_items').select('id,name,item_kind,weapon_strength,weapon_damage,weapon_defense,weapon_handedness,armor_defense').in('id', ids)
      : { data: [] as any[], error: null };
    if (error) throw error;
    const gear = (data ?? []) as Gear[];
    return () => {
      const w = pickWeapon(weaponChances, gear, { strength: m.unarmed_strength ?? 0, damage: m.unarmed_damage ?? 0 });
      const a = pickGear(armorChances, gear, 'armor');
      const rolledShield = pickGear(shieldChances, gear, 'shield');
      const shield = !w.ranged && !w.twoHanded ? rolledShield : null;
      return { weapon_name: w.name, weapon_strength: w.strength, weapon_damage: w.damage, weapon_defense: w.defense, weapon_two_handed: w.twoHanded, combat_mode: w.ranged ? 'ranged' : 'melee', armor_name: a?.name ?? '', armor_defense: a?.armor_defense ?? 0, shield_name: shield?.name ?? '', shield_defense: shield?.armor_defense ?? 0 };
    };
  }, []);

  // Battle
  const addToBattle = useCallback(async (monsterId: string, level: number = 1) => {
    if (!user || !activeWorldId) return;
    const m = monsters.find(x => x.id === monsterId);
    if (!m) return;
    // Roll attributes from min/max ranges (fallback to single value)
    const rollStr = randInRange(m.str_min ?? m.str, m.str_max ?? m.str);
    const rollCon = randInRange(m.con_min ?? m.con, m.con_max ?? m.con);
    const rollDex = randInRange(m.dex_min ?? m.dex, m.dex_max ?? m.dex);
    const rollInt = randInRange(m.int_min ?? m.int, m.int_max ?? m.int);
    const rollCha = randInRange(m.cha_min ?? m.cha, m.cha_max ?? m.cha);
    const hp = calculateHP(rollCon, level, m.is_unique, m.hp_multiplier ?? 1.0);
    const battleId = crypto.randomUUID();
    const gear = (await rollGear(m))();
    const { data: row, error } = await supabase.from('battle_monsters').insert({
      ...gear,
      user_id: user.id, world_id: activeWorldId ?? undefined, monster_id: monsterId, battle_id: battleId,
      name: m.name, str: rollStr, con: rollCon, dex: rollDex, int: rollInt, cha: rollCha,
      hp, mp: m.mp, attack: m.attack, defense: m.defense,
      xp_reward: m.xp_reward, special: m.special,
      current_hp: hp, current_mp: m.mp, level, image_url: m.image_url,
    } as any).select().single();
    if (error) throw error;
    if (row) {
      const bm: BattleMonster = {
        id: row.id, battleId: row.battle_id, name: row.name,
        str: row.str, con: row.con, dex: row.dex, int: row.int, cha: row.cha,
        hp: row.hp, mp: row.mp, attack: row.attack, defense: row.defense,
        xp_reward: row.xp_reward, special: row.special,
        currentHP: row.current_hp, currentMP: row.current_mp,
        is_unique: m.is_unique, level: (row as any).level ?? level, image_url: m.image_url,
        combatMode: gear.combat_mode as 'melee' | 'ranged', weaponName: gear.weapon_name, weaponStrength: gear.weapon_strength, weaponDamage: gear.weapon_damage, weaponDefense: gear.weapon_defense, weaponTwoHanded: gear.weapon_two_handed, armorName: gear.armor_name, armorDefense: gear.armor_defense, shieldName: gear.shield_name, shieldDefense: gear.shield_defense,
      };
      setBattleMonsters(prev => prev.some(m => m.id === bm.id) ? prev : [...prev, bm]);
      // Initiative entry is created automatically by DB trigger.

    }
  }, [user, monsters, activeWorldId, rollGear]);

  const applyBattleAction = useCallback(async (kind: 'attack' | 'heal' | 'correct', targets: { id: string; amount: number }[], heroId: string | null, actionId: string) => {
    if (!activeWorldId) throw new Error('Vyberte svět');
    const { data, error } = await supabase.rpc('battle_apply_action', {
      _world_id: activeWorldId, _action_id: actionId, _hero_id: heroId,
      _kind: kind, _targets: targets,
    });
    if (error) throw error;
    await loadAll(true);
    return data;
  }, [activeWorldId]);

  const dealDamage = useCallback(async (battleId: string, heroId: string, dmg: number) => {
    const m = battleMonsters.find(m => m.battleId === battleId);
    if (!m || dmg <= 0) return;
    return applyBattleAction('attack', [{ id: m.id, amount: Math.floor(dmg) }], heroId, crypto.randomUUID());
  }, [battleMonsters, applyBattleAction]);

  const undoBattleAttack = useCallback(async (actionId: string) => {
    if (!activeWorldId) throw new Error('Vyberte svět');
    const { error } = await supabase.rpc('battle_undo_attack', { _world_id: activeWorldId, _action_id: actionId });
    if (error) throw error;
    await loadAll();
  }, [activeWorldId]);

  const copyBattleMonster = useCallback(async (id: string, count: number) => {
    if (!user || !activeWorldId) return;
    if (!Number.isInteger(count) || count < 1 || count > 20) throw new Error('Neplatný počet kopií');
    const { data: original, error } = await supabase.from('battle_monsters').select('*').eq('id', id).eq('world_id', activeWorldId).single();
    if (error) throw error;
    const { id: ignoredId, created_at: ignoredDate, ...values } = original;
    const source = monsters.find(x => x.id === original.monster_id);
    const roll = source && [source.weapon_chances, source.armor_chances, source.shield_chances].some(chances => Object.values(chances ?? {}).some(value => value > 0)) ? await rollGear(source) : null;
    const { error: copyError } = await supabase.from('battle_monsters').insert(Array.from({ length: count }, () => ({ ...values, ...(roll ? roll() : {}), user_id: user.id, battle_id: crypto.randomUUID(), current_hp: original.hp, current_mp: original.mp, killed_by: null })));
    if (copyError) throw copyError;
    await loadAll();
  }, [user, activeWorldId, monsters, rollGear]);

  const removeFromBattle = useCallback(async (battleId: string) => {
    const { error } = await supabase.from('battle_monsters').delete().eq('battle_id', battleId).eq('world_id', activeWorldId ?? '');
    if (error) throw error;
    setBattleMonsters(prev => prev.filter(m => m.battleId !== battleId));
  }, [activeWorldId]);

  const updateBattleMP = useCallback(async (battleId: string, val: number) => {
    setBattleMonsters(prev => prev.map(m =>
      m.battleId === battleId ? { ...m, currentMP: Math.max(0, Math.min(m.mp, val)) } : m
    ));
    const m = battleMonsters.find(x => x.battleId === battleId);
    if (m) {
      const clamped = Math.max(0, Math.min(m.mp, Math.floor(val)));
      const { error } = await supabase.from('battle_monsters').update({ current_mp: clamped }).eq('id', m.id).eq('world_id', activeWorldId ?? '');
      if (error) { await loadAll(); throw error; }
    }
  }, [battleMonsters, activeWorldId]);

  const setBattleCombatMode = useCallback(async (id: string, mode: 'melee' | 'ranged') => {
    setBattleMonsters(prev => prev.map(m => m.id === id ? { ...m, combatMode: mode } : m));
    const { error } = await supabase.from('battle_monsters').update({ combat_mode: mode }).eq('id', id).eq('world_id', activeWorldId ?? '');
    if (error) { await loadAll(); throw error; }
  }, [activeWorldId]);

  // XP
  const addXP = useCallback(async (heroId: string, amount: number, note: string) => {
    const hero = heroes.find(h => h.id === heroId);
    if (amount <= 0 || !user || !activeWorldId || !hero) return;
    const { data: row } = await supabase.from('xp_archive').insert({
      user_id: user.id, world_id: activeWorldId, hero_id: heroId, amount, note,
    }).select().single();

    const updatedHeroes = heroes.map(h => h.id === heroId ? { ...h, experience: h.experience + amount } : h);
    setHeroes(updatedHeroes);
    checkLevelUps(updatedHeroes);
    await supabase.from('heroes').update({ experience: hero.experience + amount }).eq('id', heroId).eq('world_id', activeWorldId ?? '');

    if (row) {
      setXPArchive(prev => ({
        ...prev,
        [heroId]: [...(prev[heroId] || []), { amount, note, id: row.id }],
      }));
    }
  }, [user, heroes, activeWorldId]);

  const deleteXP = useCallback(async (heroId: string, idx: number) => {
    const records = xpArchive[heroId] || [];
    const removed = records[idx] as any;
    if (!removed) return;

    await supabase.from('xp_archive').delete().eq('id', removed.id).eq('world_id', activeWorldId ?? '');
    const newRecords = [...records];
    newRecords.splice(idx, 1);
    setXPArchive(prev => ({ ...prev, [heroId]: newRecords }));

    const hero = heroes.find(h => h.id === heroId);
    if (hero) {
      const newXP = Math.max(0, hero.experience - removed.amount);
      setHeroes(prev => prev.map(h => h.id === heroId ? { ...h, experience: newXP } : h));
      await supabase.from('heroes').update({ experience: newXP }).eq('id', heroId).eq('world_id', activeWorldId ?? '');
    }
  }, [heroes, xpArchive, activeWorldId]);

  const updateXP = useCallback(async (heroId: string, idx: number, amount: number, note: string) => {
    const records = xpArchive[heroId] || [];
    const old = records[idx] as any;
    if (!old) return;

    await supabase.from('xp_archive').update({ amount, note }).eq('id', old.id).eq('world_id', activeWorldId ?? '');
    const newRecords = [...records];
    newRecords[idx] = { amount, note, id: old.id };
    setXPArchive(prev => ({ ...prev, [heroId]: newRecords }));

    const hero = heroes.find(h => h.id === heroId);
    if (hero) {
      const newXP = hero.experience - old.amount + amount;
      setHeroes(prev => prev.map(h => h.id === heroId ? { ...h, experience: newXP } : h));
      await supabase.from('heroes').update({ experience: newXP }).eq('id', heroId).eq('world_id', activeWorldId ?? '');
    }
  }, [heroes, xpArchive, activeWorldId]);

  // Update kills directly (stats page)
  const updateKills = useCallback(async (k: Record<string, number>) => {
    if (!user || !activeWorldId) return;
    setMonsterKills(k);
    // Sync all kills
    for (const [name, count] of Object.entries(k)) {
      await supabase.from('monster_kills').upsert(
        { user_id: user.id, world_id: activeWorldId, monster_name: name, count },
        { onConflict: 'world_id,user_id,monster_name' }
      );
    }
    // Delete removed kills
    const currentNames = Object.keys(k);
    const { data: existing } = await supabase.from('monster_kills').select('monster_name').eq('world_id', activeWorldId);
    if (existing) {
      for (const row of existing) {
        if (!currentNames.includes((row as any).monster_name)) {
          await supabase.from('monster_kills').delete().eq('monster_name', (row as any).monster_name).eq('user_id', user.id).eq('world_id', activeWorldId);
        }
      }
    }
  }, [user, activeWorldId]);

  // Update heroes directly (stats page)
  const updateHeroes = useCallback(async (h: Hero[]) => {
    setHeroes(h);
    for (const hero of h) {
      await supabase.from('heroes').update({
        kills: hero.kills, total_damage: hero.totalDamage, experience: hero.experience,
      }).eq('id', hero.id).eq('world_id', activeWorldId ?? '');
    }
  }, [activeWorldId]);

  const setAllData = useCallback(async (h: Hero[], m: Monster[], bm: BattleMonster[]) => {
    // For import: clear and re-insert
    if (!user || !activeWorldId) return;
    // Clear existing
    await Promise.all([
      supabase.from('battle_monsters').delete().eq('world_id', activeWorldId),
      supabase.from('xp_archive').delete().eq('world_id', activeWorldId),
      supabase.from('heroes').delete().eq('world_id', activeWorldId),
      supabase.from('monsters').delete().eq('world_id', activeWorldId),
    ]);

    // Insert heroes
    for (const hero of h) {
      await supabase.from('heroes').insert({
        user_id: user.id, world_id: activeWorldId, name: hero.name, race: hero.race,
        profession: hero.profession, specialization: hero.specialization,
        experience: hero.experience, kills: hero.kills, total_damage: hero.totalDamage,
      });
    }
    // Insert monsters
    for (const mon of m) {
      await supabase.from('monsters').insert({
        user_id: user.id, world_id: activeWorldId, name: mon.name, str: mon.str, con: mon.con, dex: mon.dex,
        int: mon.int, cha: mon.cha, hp: mon.hp, mp: mon.mp, attack: mon.attack,
        defense: mon.defense, xp_reward: mon.xp_reward, special: mon.special,
      });
    }

    await loadAll();
  }, [user, activeWorldId]);

  return {
    heroes, monsters, battleMonsters, monsterKills, xpArchive, loading,
    levelUpQueue, dismissLevelUp,
    addHero, editHero, deleteHero,
    addMonster, editMonster, deleteMonster,
    addToBattle, dealDamage, applyBattleAction, undoBattleAttack, copyBattleMonster, removeFromBattle, updateBattleMP, setBattleCombatMode,
    addXP, deleteXP, updateXP,
    updateKills, updateHeroes,
    setAllData,
  };
}
