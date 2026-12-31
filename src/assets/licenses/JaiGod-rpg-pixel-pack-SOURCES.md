# RPG Pixel Pack — copied art sources

Source: https://github.com/JaiGod/rpg-pixel-pack
Local review checkout: `/tmp/rpg-pixel-pack/`

The PNG art in this directory is distributed under **CC0 1.0 Universal**. The
repository's source code is MIT-licensed; no Godot source code is copied into
this game. The complete license is retained in
`JaiGod-rpg-pixel-pack-LICENSE.txt`.

## Character sheets and portraits

- `characters/presets/mage/mage_wizard_male.png` → `characters/npc/elder.png`
- `characters/presets/farmer/farmer_homesteader_male.png` → `characters/npc/valley-guide.png`
- `characters/presets/necromancer/necro_lich_acolyte_male.png` → `characters/npc/swamp-guide.png`
- `characters/presets/knight/knight_paladin_male.png` → `characters/npc/peak-guide.png`

Each `*-portrait.png` is a nearest-neighbor crop of frame `(0, 0)` from the
corresponding 32×32 character sheet, scaled 2× and padded for the UI.

## Environment atlases, props and buildings

- `environments/tilesets/village.png` → `environment/tilesets/village.png`
- `environments/tilesets/forest.png` → `environment/tilesets/forest.png`
- `environments/tilesets/swamp.png` → `environment/tilesets/swamp.png`
- `environments/tilesets/snow.png` → `environment/tilesets/snow.png`
- `environments/props/tree_oak.png` → `environment/tree-oak.png`
- `environments/props/tree_big.png` → `environment/tree-big.png`
- `environments/props/tree_pine.png` → `environment/tree-pine.png`
- `environments/props/tree_willow.png` → `environment/tree-willow.png`
- `environments/props/tree_dead.png` → `environment/tree-dead.png`
- `environments/props/tree_snowpine.png` → `environment/tree-snowpine.png`
- `environments/props/mushroom_giant.png` → `environment/mushroom-giant.png`
- `environments/props/crystal_cluster.png` → `environment/crystal.png`
- `environments/props/pillar_ruin.png` → `environment/pillar.png`
- `buildings/small_houses/house_small_cottage.png` → `environment/cottage.png`
- `buildings/blacksmiths/blacksmith_forge.png` → `environment/forge.png`
- `buildings/wizard_towers/tower_arcane.png` → `environment/tower.png`
- `environments/tilesets/village.png` crop `(x=192, y=96, 32×32)`, grass colors
  made transparent and the 24×20 stone centered on 32×32 → `environment/rock.png`.
  This is the pack's village `rock` obstacle tile (its forest tile `(224, 96)`
  is the same stone on forest grass); only the brick-style background was
  removed so the prop sits on any biome.
- `assets/ui/bar_back.png`, `bar_health.png`, `bar_mana.png`, `bar_xp.png` →
  `ui/bar-back.png`, `ui/bar-health.png`, `ui/bar-mana.png`, `ui/bar-xp.png`
- `furniture/decorations/wall_clock.png` → `ui/clock.png`
- `equipment/shields/shield_royal.png` → `ui/shield.png`
- `animations/fire/campfire.png` → `effects/campfire.png`
- `animations/portals/portal_magic.png` → `effects/magic-circle.png`
- `animations/effects/smoke_puff.png` → `effects/smoke.png`
- `animations/water/water.png`, `animations/water/swamp_water.png` →
  `effects/water.png`, `effects/swamp-water.png`

The atlases retain the pack's 8×4 layout of 32×32 tiles. The game uses only the
PNG art and does not depend on the pack's Godot runtime.
