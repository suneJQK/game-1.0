// Local, license-checked pixel art. Static URLs let Vite emit every image in the build.
// NPCs use the RPG Pixel Pack's 6 × 18 character layout. Keep their IDs
// separate from the four player classes so the approved class art is untouched.
const npcArt = (sheet, portrait) => ({ sheet, portrait });

export const NPC_ART = {
  elder: npcArt(
    new URL("./assets/characters/npc/elder.png", import.meta.url).href,
    new URL("./assets/characters/npc/elder-portrait.png", import.meta.url).href,
  ),
  "valley-guide": npcArt(
    new URL("./assets/characters/npc/valley-guide.png", import.meta.url).href,
    new URL("./assets/characters/npc/valley-guide-portrait.png", import.meta.url).href,
  ),
  "swamp-guide": npcArt(
    new URL("./assets/characters/npc/swamp-guide.png", import.meta.url).href,
    new URL("./assets/characters/npc/swamp-guide-portrait.png", import.meta.url).href,
  ),
  "peak-guide": npcArt(
    new URL("./assets/characters/npc/peak-guide.png", import.meta.url).href,
    new URL("./assets/characters/npc/peak-guide-portrait.png", import.meta.url).href,
  ),
};

export const CLASS_ART = {
  sword: {
    sheet: new URL("./assets/characters/spriteai/kestrel.png", import.meta.url).href,
    portrait: new URL("./assets/characters/spriteai/kestrel-portrait.png", import.meta.url).href,
  },
  shadow: {
    sheet: new URL("./assets/characters/spriteai/candy-cane-elf-shadow.png", import.meta.url).href,
    portrait: new URL("./assets/characters/spriteai/candy-cane-elf-shadow-portrait.png", import.meta.url).href,
  },
  body: {
    sheet: new URL("./assets/characters/spriteai/gingerbread-soldier.png", import.meta.url).href,
    portrait: new URL("./assets/characters/spriteai/gingerbread-soldier-portrait.png", import.meta.url).href,
  },
  alchemist: {
    sheet: new URL("./assets/characters/spriteai/poppy-farmer.png", import.meta.url).href,
    portrait: new URL("./assets/characters/spriteai/poppy-farmer-portrait.png", import.meta.url).href,
  },
  // Retain the legacy elder key used by dialogue and older saves.
  elder: NPC_ART.elder,
};

// Each atlas is an 8 × 4 grid of 32 × 32 tiles. The zone IDs deliberately
// match ZONES so the ground renderer can select an atlas without a lookup table.
export const TERRAIN_ART = {
  town: { url: new URL("./assets/environment/tilesets/village.png", import.meta.url).href, biome: "village" },
  valley: { url: new URL("./assets/environment/tilesets/forest.png", import.meta.url).href, biome: "forest" },
  swamp: { url: new URL("./assets/environment/tilesets/swamp.png", import.meta.url).href, biome: "swamp" },
  peak: { url: new URL("./assets/environment/tilesets/snow.png", import.meta.url).href, biome: "snow" },
};

export const ENEMY_ART = {
  wolf: { url: new URL("./assets/monsters/hound.png", import.meta.url).href, frame: 32, layout: "creature" },
  shadow: { url: new URL("./assets/monsters/wraith.png", import.meta.url).href, frame: 32, layout: "creature" },
  golem: { url: new URL("./assets/monsters/golem-minion.png", import.meta.url).href, frame: 32, layout: "character" },
  fireSerpent: { url: new URL("./assets/monsters/dragon.png", import.meta.url).href, frame: 64, layout: "creature" },
  shadowBoss: { url: new URL("./assets/monsters/shadow-lord.png", import.meta.url).href, frame: 64, layout: "creature" },
  heavenBoss: { url: new URL("./assets/monsters/heaven.png", import.meta.url).href, frame: 64, layout: "creature" },
};

export const ENVIRONMENT_ART = {
  tree: { url: new URL("./assets/environment/tree-oak.png", import.meta.url).href, scale: 0.9 },
  treeBig: { url: new URL("./assets/environment/tree-big.png", import.meta.url).href, scale: 0.9 },
  pine: { url: new URL("./assets/environment/tree-pine.png", import.meta.url).href, scale: 1 },
  snowPine: { url: new URL("./assets/environment/tree-snowpine.png", import.meta.url).href, scale: 1 },
  deadTree: { url: new URL("./assets/environment/tree-dead.png", import.meta.url).href, scale: 0.9 },
  willow: { url: new URL("./assets/environment/tree-willow.png", import.meta.url).href, scale: 0.9 },
  mushroom: { url: new URL("./assets/environment/mushroom-giant.png", import.meta.url).href, scale: 1 },
  crystal: { url: new URL("./assets/environment/crystal.png", import.meta.url).href, scale: 1 },
  cottage: { url: new URL("./assets/environment/cottage.png", import.meta.url).href, scale: 0.82 },
  forge: { url: new URL("./assets/environment/forge.png", import.meta.url).href, scale: 0.82 },
  tower: { url: new URL("./assets/environment/tower.png", import.meta.url).href, scale: 0.55 },
  pillar: { url: new URL("./assets/environment/pillar.png", import.meta.url).href, scale: 1 },
  rock: { url: new URL("./assets/environment/rock.png", import.meta.url).href, scale: 1 },
};

const localArt = (path, extra = {}) => ({
  url: new URL(path, import.meta.url).href,
  ...extra,
});

// Every harvestable plant and every UI glyph is an existing local PNG. The
// inactive variants are source sprites too; there is no procedural fallback.
export const INGREDIENT_ART = {
  ling_thao: {
    active: localArt("./assets/ingredients/ling-thao.png").url,
    inactive: localArt("./assets/ingredients/ling-thao-sprout.png").url,
  },
  tu_linh_qua: {
    active: localArt("./assets/ingredients/tu-linh-qua.png").url,
    inactive: localArt("./assets/ingredients/tu-linh-qua-sprout.png").url,
  },
  u_minh_hoa: {
    active: localArt("./assets/ingredients/u-minh-hoa.png").url,
    inactive: localArt("./assets/ingredients/u-minh-hoa-sprout.png").url,
  },
  thach_tinh: {
    active: localArt("./assets/ingredients/thach-tinh.png").url,
    inactive: localArt("./assets/ingredients/thach-tinh-harvested.png").url,
  },
  thien_dia_hoa: {
    active: localArt("./assets/ingredients/thien-dia-hoa.png").url,
    inactive: localArt("./assets/ingredients/thien-dia-hoa-sprout.png").url,
  },
};

export const UI_ART = {
  sword: { url: new URL("./assets/items/sword-iron.png", import.meta.url).href },
  shield: { url: new URL("./assets/ui/shield.png", import.meta.url).href },
  flask: { url: new URL("./assets/ui/flask.png", import.meta.url).href },
  map: { url: new URL("./assets/ui/map.png", import.meta.url).href },
  bag: { url: new URL("./assets/ui/bag.png", import.meta.url).href, glyph: true },
  book: { url: new URL("./assets/ui/book.png", import.meta.url).href },
  save: { url: new URL("./assets/ui/save.png", import.meta.url).href, glyph: true },
  user: { url: new URL("./assets/ui/user.png", import.meta.url).href, glyph: true },
  skull: { url: new URL("./assets/ui/skull.png", import.meta.url).href },
  heart: { url: new URL("./assets/ui/heart.png", import.meta.url).href },
  spark: { url: new URL("./assets/ui/spark.png", import.meta.url).href },
  coin: { url: new URL("./assets/ui/coin.png", import.meta.url).href },
  gem: { url: new URL("./assets/ui/gem.png", import.meta.url).href },
  herb: { url: new URL("./assets/ui/herb.png", import.meta.url).href },
  ring: { url: new URL("./assets/ui/ring.png", import.meta.url).href },
  talisman: { url: new URL("./assets/ui/talisman.png", import.meta.url).href },
  play: { url: new URL("./assets/ui/play.png", import.meta.url).href, glyph: true },
  close: { url: new URL("./assets/ui/close.png", import.meta.url).href, glyph: true },
  lock: { url: new URL("./assets/ui/lock.png", import.meta.url).href, glyph: true },
  check: { url: new URL("./assets/ui/check.png", import.meta.url).href, glyph: true },
  arrow: { url: new URL("./assets/ui/arrow.png", import.meta.url).href, glyph: true },
  clock: { url: new URL("./assets/ui/clock.png", import.meta.url).href },
  crosshair: { url: new URL("./assets/ui/crosshair.png", import.meta.url).href, glyph: true },
  home: { url: new URL("./assets/ui/home.png", import.meta.url).href, glyph: true },
  player: { url: new URL("./assets/ui/player.png", import.meta.url).href },
  boss: { url: new URL("./assets/ui/skull.png", import.meta.url).href },
};

export const UI_BAR_ART = {
  back: new URL("./assets/ui/bar-back.png", import.meta.url).href,
  health: new URL("./assets/ui/bar-health.png", import.meta.url).href,
  mana: new URL("./assets/ui/bar-mana.png", import.meta.url).href,
  xp: new URL("./assets/ui/bar-xp.png", import.meta.url).href,
};

export const EFFECT_ART = {
  blueWisp: localArt("./assets/effects/blue-wisp.png").url,
  purpleWisp: localArt("./assets/effects/purple-wisp.png").url,
  goldWisp: localArt("./assets/effects/gold-wisp.png").url,
  greenWisp: localArt("./assets/effects/green-wisp.png").url,
  redWisp: localArt("./assets/effects/red-wisp.png").url,
  blueMote: localArt("./assets/effects/blue-mote.png").url,
  purpleMote: localArt("./assets/effects/purple-mote.png").url,
  greenMote: localArt("./assets/effects/green-mote.png").url,
  goldMote: localArt("./assets/effects/gold-mote.png").url,
  silverMote: new URL("./assets/ui/particle-silver.png", import.meta.url).href,
  redMote: new URL("./assets/ui/particle-red.png", import.meta.url).href,
  shield: localArt("./assets/effects/shield.png").url,
  runeFire: localArt("./assets/effects/rune-fire.png").url,
  runeShadow: localArt("./assets/effects/rune-shadow.png").url,
  runeHeaven: localArt("./assets/effects/rune-heaven.png").url,
  iceCrystal: localArt("./assets/effects/ice-crystal.png").url,
  healingCrystal: localArt("./assets/effects/healing-crystal.png").url,
  crystalShard: localArt("./assets/effects/crystal-shard.png").url,
  campfire: localArt("./assets/effects/campfire.png").url,
  magicCircle: localArt("./assets/effects/magic-circle.png").url,
  smoke: localArt("./assets/effects/smoke.png").url,
  slash: localArt("./assets/effects/slash.png").url,
  fireball: localArt("./assets/effects/fireball.png").url,
  shadow: localArt("./assets/effects/shadow.png").url,
};

export const EFFECT_FRAMES = {
  campfire: { frame: 32, fps: 10, count: 6 },
  magicCircle: { frame: 64, fps: 10, count: 8 },
  smoke: { frame: 32, fps: 10, count: 6 },
};

export const GROUND_DETAIL_ART = {
  water: new URL("./assets/effects/water.png", import.meta.url).href,
  swampWater: new URL("./assets/effects/swamp-water.png", import.meta.url).href,
};

export function uiIconUrl(name) {
  return UI_ART[name]?.url ?? UI_ART.spark.url;
}

// JaiGod supplies the equipment silhouettes; psy88620 supplies pills and jewelry.
const ITEM_URLS = {
  "sword-wooden": new URL("./assets/items/sword-wooden.png", import.meta.url).href,
  "sword-iron": new URL("./assets/items/sword-iron.png", import.meta.url).href,
  "sword-steel": new URL("./assets/items/sword-steel.png", import.meta.url).href,
  "sword-gold": new URL("./assets/items/sword-gold.png", import.meta.url).href,
  "sword-crystal": new URL("./assets/items/sword-crystal.png", import.meta.url).href,
  "sword-flame": new URL("./assets/items/sword-flame.png", import.meta.url).href,
  "sword-shadow": new URL("./assets/items/sword-shadow.png", import.meta.url).href,
  "axe-battle": new URL("./assets/items/axe-battle.png", import.meta.url).href,
  "spear-halberd": new URL("./assets/items/spear-halberd.png", import.meta.url).href,
  "staff-crystal": new URL("./assets/items/staff-crystal.png", import.meta.url).href,
  "staff-fire": new URL("./assets/items/staff-fire.png", import.meta.url).href,
  "staff-necro": new URL("./assets/items/staff-necro.png", import.meta.url).href,
  "staff-cosmic": new URL("./assets/items/staff-cosmic.png", import.meta.url).href,
  "wand-bone": new URL("./assets/items/wand-bone.png", import.meta.url).href,
  "wand-sapphire": new URL("./assets/items/wand-sapphire.png", import.meta.url).href,
  "wand-star": new URL("./assets/items/wand-star.png", import.meta.url).href,
  "armor-leather": new URL("./assets/items/armor-leather.png", import.meta.url).href,
  "armor-chainmail": new URL("./assets/items/armor-chainmail.png", import.meta.url).href,
  "armor-plate": new URL("./assets/items/armor-plate.png", import.meta.url).href,
  "armor-gold": new URL("./assets/items/armor-gold.png", import.meta.url).href,
  "armor-robe": new URL("./assets/items/armor-robe.png", import.meta.url).href,
  "helmet-leather": new URL("./assets/items/helmet-leather.png", import.meta.url).href,
  "helmet-wizard": new URL("./assets/items/helmet-wizard.png", import.meta.url).href,
  "helmet-horned": new URL("./assets/items/helmet-horned.png", import.meta.url).href,
  "chainmail": new URL("./assets/items/chainmail.png", import.meta.url).href,
  "chestplate": new URL("./assets/items/chestplate.png", import.meta.url).href,
  "crown": new URL("./assets/items/crown.png", import.meta.url).href,
  "ring-ruby": new URL("./assets/items/ring-ruby.png", import.meta.url).href,
  "ring-silver": new URL("./assets/items/ring-silver.png", import.meta.url).href,
  "amulet-sapphire": new URL("./assets/items/amulet-sapphire.png", import.meta.url).href,
  "necklace-tooth": new URL("./assets/items/necklace-tooth.png", import.meta.url).href,
  "pill-health": new URL("./assets/items/pill-health.png", import.meta.url).href,
  "pill-mana": new URL("./assets/items/pill-mana.png", import.meta.url).href,
  "pill-green": new URL("./assets/items/pill-green.png", import.meta.url).href,
  "pill-purple": new URL("./assets/items/pill-purple.png", import.meta.url).href,
  "pill-yellow": new URL("./assets/items/pill-yellow.png", import.meta.url).href,
};

const ITEM_ART = {
  weapon: {
    common: "sword-wooden", spirit: "sword-iron", mystic: "sword-steel",
    primordial: "sword-crystal", heaven: "sword-gold",
  },
  armor: {
    common: "armor-leather", spirit: "armor-chainmail", mystic: "armor-plate",
    primordial: "armor-robe", heaven: "armor-gold",
  },
  talisman: {
    common: "wand-bone", spirit: "wand-sapphire", mystic: "staff-crystal",
    primordial: "staff-necro", heaven: "staff-cosmic",
  },
  ring: {
    common: "ring-silver", spirit: "ring-ruby", mystic: "amulet-sapphire",
    primordial: "necklace-tooth", heaven: "crown",
  },
};

const PILL_ART = {
  heal: "pill-health", mana: "pill-mana", defense: "pill-yellow",
  attack: "pill-purple", great: "pill-green",
};

export function itemArtUrl(item) {
  if (!item) return null;
  if (item.art && ITEM_URLS[item.art]) return ITEM_URLS[item.art];
  const slot = ITEM_ART[item.slot] ?? ITEM_ART.weapon;
  return ITEM_URLS[slot[item.quality] ?? slot.common] ?? null;
}

export function pillArtUrl(id) {
  return ITEM_URLS[PILL_ART[id]] ?? null;
}

export function classPortraitUrl(classId) {
  return CLASS_ART[classId]?.portrait ?? NPC_ART[classId]?.portrait ?? CLASS_ART.sword.portrait;
}

export function classSheetUrl(classId) {
  return CLASS_ART[classId]?.sheet ?? NPC_ART[classId]?.sheet ?? CLASS_ART.sword.sheet;
}

const images = new Map();

function loadImage(source) {
  if (typeof Image === "undefined") return null;
  let image = images.get(source);
  if (!image) {
    image = new Image();
    image.src = source;
    images.set(source, image);
  }
  return image;
}

/** Expose the cached image so the pre-rendered ground can be repainted on load. */
export function getAssetImage(source) {
  return loadImage(source);
}

function collectUrls(value) {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectUrls);
  if (value && typeof value === "object") return Object.values(value).flatMap(collectUrls);
  return [];
}

/** Start loading every local image once; renderers simply wait for readiness. */
export function preloadAssets() {
  const sources = new Set(collectUrls([
    CLASS_ART, NPC_ART, ENEMY_ART, ENVIRONMENT_ART, TERRAIN_ART,
    INGREDIENT_ART, UI_ART, UI_BAR_ART, EFFECT_ART, GROUND_DETAIL_ART, ITEM_URLS,
  ]));
  for (const source of sources) loadImage(source);
}

/** Draw an image with its bottom-center anchored at x/y. Returns false while loading or in non-DOM tests. */
export function drawSprite(ctx, source, frame, x, y, width, height, options = {}) {
  const image = loadImage(source);
  if (!image?.complete || !image.naturalWidth) return false;
  const sx = frame?.sx ?? 0, sy = frame?.sy ?? 0;
  const sw = frame?.sw ?? image.naturalWidth, sh = frame?.sh ?? image.naturalHeight;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha *= options.alpha ?? 1;
  if (options.filter) ctx.filter = options.filter;
  const dw = width ?? image.naturalWidth * (options.scale ?? 1);
  const dh = height ?? image.naturalHeight * (options.scale ?? 1);
  ctx.translate(Math.round(x), Math.round(y));
  if (options.flip) ctx.scale(-1, 1);
  ctx.drawImage(image, sx, sy, sw, sh, -dw / 2, -dh, dw, dh);
  ctx.restore();
  return true;
}

/** Draw an existing image centered on x/y, optionally rotated for projectiles and slashes. */
export function drawSpriteCentered(ctx, source, frame, x, y, width, height, options = {}) {
  const image = loadImage(source);
  if (!image?.complete || !image.naturalWidth) return false;
  const sx = frame?.sx ?? 0, sy = frame?.sy ?? 0;
  const sw = frame?.sw ?? image.naturalWidth, sh = frame?.sh ?? image.naturalHeight;
  const dw = width ?? image.naturalWidth * (options.scale ?? 1);
  const dh = height ?? image.naturalHeight * (options.scale ?? 1);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha *= options.alpha ?? 1;
  if (options.filter) ctx.filter = options.filter;
  if (options.composite) ctx.globalCompositeOperation = options.composite;
  ctx.translate(x, y);
  if (options.angle) ctx.rotate(options.angle);
  ctx.drawImage(image, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
  return true;
}
