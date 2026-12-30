// Local, license-checked pixel art. Static URLs let Vite emit every image in the build.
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
  elder: {
    sheet: new URL("./assets/characters/elder.png", import.meta.url).href,
    portrait: new URL("./assets/characters/elder.png", import.meta.url).href,
  },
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
  pine: { url: new URL("./assets/environment/tree-pine.png", import.meta.url).href, scale: 1 },
  deadTree: { url: new URL("./assets/environment/tree-dead.png", import.meta.url).href, scale: 0.9 },
  crystal: { url: new URL("./assets/environment/crystal.png", import.meta.url).href, scale: 1 },
  cottage: { url: new URL("./assets/environment/cottage.png", import.meta.url).href, scale: 0.82 },
  forge: { url: new URL("./assets/environment/forge.png", import.meta.url).href, scale: 0.82 },
  tower: { url: new URL("./assets/environment/tower.png", import.meta.url).href, scale: 0.55 },
  pillar: { url: new URL("./assets/environment/pillar.png", import.meta.url).href, scale: 1 },
};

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
  return CLASS_ART[classId]?.portrait ?? CLASS_ART.sword.portrait;
}

export function classSheetUrl(classId) {
  return CLASS_ART[classId]?.sheet ?? CLASS_ART.sword.sheet;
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

/** Start loading once; the renderer keeps its procedural fallback until each image is ready. */
export function preloadAssets() {
  const sources = new Set();
  const collect = (value) => {
    if (typeof value === "string") sources.add(value);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  };
  collect(CLASS_ART); collect(ENEMY_ART); collect(ENVIRONMENT_ART); collect(ITEM_URLS);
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
