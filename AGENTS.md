# Architecture rules

- WorldProvider wraps GameProvider; battle data and operations use the active world to prevent mixing campaigns.
- Confirmed battle attacks, healing and HP corrections use battle_apply_action; transactional receipts prevent replay and preserve existing damage/XP formulas.
- Undo uses world-locked server snapshots and retains reversed receipts; reject intervening changes to prevent overwriting HP or statistics.
- Battle controls live under components/battle, with shared numeric validation in lib/battle, so presentation stays separate from persisted game rules.
- Every game-data insert and import explicitly sets the active world, and hero initiative triggers copy the hero world; database defaults must never choose a campaign.
- Battle initiative lists all combatants in one sorted list; separate monster cards expose statistics without opening the editing detail.
- Pricing availability uses world-scoped settlement type codes (null means all, an empty array means none) on each product; client and server use the same rule so price previews and exports agree.
- Products have database-assigned, unique per-world numeric IDs; simplified imports match those IDs and preserve internal codes and other metadata to prevent duplicate products after renaming.
- Pricing XLSX uses one visible Czech product sheet and a hidden dropdown source of settlement type combinations; no macros are required for selecting multiple types.
- Beast weapons, armor and shields are price_items; monsters hold three independent percentage maps and battle_monsters store the rolled gear snapshot so later edits never change a running fight.
