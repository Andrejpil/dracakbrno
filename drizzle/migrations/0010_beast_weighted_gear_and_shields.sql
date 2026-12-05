ALTER TABLE public.price_items
  ADD COLUMN weapon_defense integer NOT NULL DEFAULT 0,
  ADD COLUMN weapon_handedness text NOT NULL DEFAULT 'one_hand';
ALTER TABLE public.price_items DROP CONSTRAINT price_items_item_kind_check;
ALTER TABLE public.price_items
  ADD CONSTRAINT price_items_item_kind_check CHECK (item_kind IS NULL OR item_kind IN ('melee','ranged','armor','shield')),
  ADD CONSTRAINT price_items_weapon_handedness_check CHECK (weapon_handedness IN ('one_hand','two_hand'));

ALTER TABLE public.monsters
  ADD COLUMN weapon_chances jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN armor_chances jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN shield_chances jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.monsters
  ADD CONSTRAINT monsters_weapon_chances_object CHECK (jsonb_typeof(weapon_chances) = 'object'),
  ADD CONSTRAINT monsters_armor_chances_object CHECK (jsonb_typeof(armor_chances) = 'object'),
  ADD CONSTRAINT monsters_shield_chances_object CHECK (jsonb_typeof(shield_chances) = 'object');

UPDATE public.monsters AS m
SET weapon_chances = COALESCE((
  SELECT jsonb_object_agg(item_id, (100.0 / array_length(m.weapon_item_ids, 1))::numeric)
  FROM unnest(m.weapon_item_ids) AS item_id
), '{}'::jsonb),
armor_chances = CASE
  WHEN m.armor_item_id IS NOT NULL THEN jsonb_build_object(m.armor_item_id::text, 100)
  ELSE '{}'::jsonb
END;

ALTER TABLE public.battle_monsters
  ADD COLUMN weapon_defense integer NOT NULL DEFAULT 0,
  ADD COLUMN weapon_two_handed boolean NOT NULL DEFAULT false,
  ADD COLUMN shield_name text NOT NULL DEFAULT '',
  ADD COLUMN shield_defense integer NOT NULL DEFAULT 0;

COMMENT ON COLUMN public.monsters.weapon_item_ids IS 'DEPRECATED: replaced by weapon_chances with independent percentage rolls';
COMMENT ON COLUMN public.monsters.armor_item_id IS 'DEPRECATED: replaced by armor_chances with independent percentage rolls';