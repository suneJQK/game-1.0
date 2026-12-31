import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CLASS_ART, NPC_ART, TERRAIN_ART, ENEMY_ART, ENVIRONMENT_ART,
  INGREDIENT_ART, UI_ART, UI_BAR_ART, EFFECT_ART, EFFECT_FRAMES, GROUND_DETAIL_ART,
  classPortraitUrl, itemArtUrl, pillArtUrl, uiIconUrl, preloadAssets,
} from "../src/assets.js";
import { CLASS_SPRITE_METADATA } from "../src/spriteai.js";

function assertLocalImage(source) {
  assert.ok(source, "asset URL should exist");
  assert.ok(existsSync(fileURLToPath(source)), `missing local image: ${source}`);
}

function pngSize(source) {
  const bytes = readFileSync(fileURLToPath(source));
  assert.equal(bytes.toString("ascii", 1, 4), "PNG", `${source} is not a PNG`);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function sourceFrames(data) {
  if (Array.isArray(data.frames)) return data.frames;
  return Object.entries(data.frames)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, frame]) => frame);
}

function sourceTag(data, name) {
  const tag = data.meta.frameTags.find((item) => item.name === name);
  assert.ok(tag, `missing source tag ${name}`);
  return tag;
}

function assertClipMatchesSource(clip, data, sheetSize, label) {
  const tag = sourceTag(data, clip.tag);
  const frames = sourceFrames(data);
  const first = clip.from - tag.from;
  const last = clip.to - tag.from;
  assert.ok(first >= 0 && last >= first && last < tag.to - tag.from + 1,
    `${label}: clip range is outside ${clip.tag}`);
  const selected = frames.slice(clip.from, clip.to + 1);
  assert.equal(clip.count, selected.length, `${label}: wrong frame count`);
  assert.equal(clip.to - clip.from + 1, clip.count, `${label}: inconsistent range`);
  assert.ok(clip.w > 0 && clip.h > 0, `${label}: empty frame`);
  selected.forEach((frame, index) => {
    const rect = frame.frame;
    assert.deepEqual(
      [clip.x + index * clip.w, clip.y, clip.w, clip.h],
      [rect.x, rect.y, rect.w, rect.h],
      `${label}: frame ${clip.from + index} does not match ${clip.tag}`,
    );
    assert.equal(frame.rotated, false, `${label}: rotated frames are not supported`);
    assert.equal(frame.trimmed, false, `${label}: trimmed frames are not supported`);
    assert.ok(Math.abs(clip.fps - 1000 / frame.duration) < 1e-9,
      `${label}: frame duration does not match source`);
  });
  assert.ok(clip.x >= 0 && clip.y >= 0, `${label}: negative source coordinate`);
  assert.ok(clip.x + clip.count * clip.w <= sheetSize.width, `${label}: exceeds sheet width`);
  assert.ok(clip.y + clip.h <= sheetSize.height, `${label}: exceeds sheet height`);
}

test("all character, enemy and scenery sprite sheets are bundled locally", () => {
  for (const art of Object.values(CLASS_ART)) Object.values(art).forEach(assertLocalImage);
  for (const art of Object.values(NPC_ART)) Object.values(art).forEach(assertLocalImage);
  for (const art of Object.values(ENEMY_ART)) assertLocalImage(art.url);
  for (const art of Object.values(ENVIRONMENT_ART)) assertLocalImage(art.url);
  for (const art of Object.values(TERRAIN_ART)) assertLocalImage(art.url);
});

test("NPC portraits are single frames and all four biome atlases are bundled", () => {
  for (const [id, art] of Object.entries(NPC_ART)) {
    assert.deepEqual(pngSize(art.sheet), { width: 192, height: 576 }, `${id}: character sheet`);
    assert.deepEqual(pngSize(art.portrait), { width: 70, height: 70 }, `${id}: portrait crop`);
    assert.equal(classPortraitUrl(id), art.portrait, `${id}: dialogue portrait`);
  }
  assert.equal(classPortraitUrl("elder"), NPC_ART.elder.portrait);
  assert.deepEqual(Object.keys(TERRAIN_ART), ["town", "valley", "swamp", "peak"]);
  for (const [zone, art] of Object.entries(TERRAIN_ART)) {
    assert.deepEqual(pngSize(art.url), { width: 256, height: 128 }, `${zone}: atlas dimensions`);
  }
});

test("every equipment quality and pill has a pixel icon", () => {
  for (const slot of ["weapon", "armor", "talisman", "ring"]) {
    for (const quality of ["common", "spirit", "mystic", "primordial", "heaven"]) {
      assertLocalImage(itemArtUrl({ slot, quality }));
    }
  }
  for (const id of ["heal", "mana", "defense", "attack", "great"]) assertLocalImage(pillArtUrl(id));
});

const spriteSources = {
  sword: { sheet: "kestrel.png", metadata: "kestrel.aseprite.json" },
  shadow: { sheet: "candy-cane-elf-shadow.png", metadata: "candy-cane-elf.aseprite.json" },
  body: { sheet: "gingerbread-soldier.png", metadata: "gingerbread-soldier.aseprite.json" },
  alchemist: { sheet: "poppy-farmer.png", metadata: "poppy-farmer.aseprite.json" },
};

test("SpriteAI animation and portrait crops match the source Aseprite metadata", () => {
  for (const [classId, source] of Object.entries(spriteSources)) {
    const sheetUrl = new URL(`../src/assets/characters/spriteai/${source.sheet}`, import.meta.url);
    const metadataUrl = new URL(`../src/assets/characters/spriteai/metadata/${source.metadata}`, import.meta.url);
    const data = JSON.parse(readFileSync(fileURLToPath(metadataUrl), "utf8"));
    const frames = sourceFrames(data);
    const sheetSize = pngSize(sheetUrl);
    assert.deepEqual(sheetSize, { width: data.meta.size.w, height: data.meta.size.h });
    assertLocalImage(CLASS_ART[classId].sheet);
    assertLocalImage(CLASS_ART[classId].portrait);
    assert.ok(pngSize(CLASS_ART[classId].portrait).width > 0);

    const metadata = CLASS_SPRITE_METADATA[classId];
    assert.equal(metadata.drawScale, 0.5, `${classId}: player sprite should be drawn at 50%`);
    assert.equal(metadata.frameWidth, frames[0].frame.w);
    assert.equal(metadata.frameHeight, frames[0].frame.h);
    for (const frame of frames) {
      assert.equal(frame.frame.w, metadata.frameWidth, `${classId}: inconsistent frame width`);
      assert.equal(frame.frame.h, metadata.frameHeight, `${classId}: inconsistent frame height`);
    }
    for (const [action, directionClips] of Object.entries(metadata.animations)) {
      for (const direction of ["down", "up", "right", "left"]) {
        assertClipMatchesSource(directionClips[direction], data, sheetSize,
          `${classId} ${action} ${direction}`);
      }
    }

    const portrait = metadata.portrait;
    const portraitFrame = frames[portrait.frame];
    const portraitTag = sourceTag(data, portrait.tag);
    assert.ok(portrait.frame >= portraitTag.from && portrait.frame <= portraitTag.to,
      `${classId}: portrait is outside ${portrait.tag}`);
    assert.deepEqual(
      [portrait.x, portrait.y, portrait.w, portrait.h],
      [portraitFrame.frame.x, portraitFrame.frame.y, portraitFrame.frame.w, portraitFrame.frame.h],
      `${classId}: portrait crop does not match its source frame`,
    );
  }
});

const effectSources = {
  campfire: "campfire.png",
  magicCircle: "magic-circle.png",
  smoke: "smoke.png",
};

test("ingredients, UI icons, bars, effects and ground details are bundled PNGs", () => {
  for (const [id, art] of Object.entries(INGREDIENT_ART)) {
    assertLocalImage(art.active);
    assertLocalImage(art.inactive);
    assert.notEqual(art.active, art.inactive, `${id}: active/inactive art should differ`);
    assert.ok(pngSize(art.active).width > 0);
  }
  for (const [name, art] of Object.entries(UI_ART)) {
    assertLocalImage(art.url);
    assert.equal(uiIconUrl(name), art.url, `${name}: icon URL should match`);
    assert.ok(pngSize(art.url).width > 0);
  }
  for (const source of Object.values(UI_BAR_ART)) assertLocalImage(source);
  for (const source of Object.values(EFFECT_ART)) assertLocalImage(source);
  for (const source of Object.values(GROUND_DETAIL_ART)) assertLocalImage(source);
});

test("effect sprite sheets match their frame metadata", () => {
  for (const [key, file] of Object.entries(effectSources)) {
    const meta = EFFECT_FRAMES[key];
    assert.ok(meta, `${key}: missing frame metadata`);
    const size = pngSize(new URL(`../src/assets/effects/${file}`, import.meta.url).href);
    assert.equal(size.width, meta.frame * meta.count, `${key}: sheet width`);
    assert.equal(size.height, meta.frame, `${key}: sheet height`);
    assert.ok(meta.fps > 0);
  }
});

test("every environment prop and NPC sprite has a local PNG", () => {
  for (const [key, art] of Object.entries(ENVIRONMENT_ART)) {
    assertLocalImage(art.url);
    assert.ok(pngSize(art.url).width > 0 && pngSize(art.url).height > 0, `${key}: empty prop`);
  }
  for (const [id, art] of Object.entries(NPC_ART)) {
    assertLocalImage(art.sheet);
    assertLocalImage(art.portrait);
    assert.ok(pngSize(art.sheet).height === 576, `${id}: expected 6x18 character sheet`);
  }
});

test("preloading is safe without a DOM", () => {
  assert.doesNotThrow(() => preloadAssets());
});
