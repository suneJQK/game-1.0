import { CLASSES, INGREDIENTS, zoneAt } from "./data.js";
import {
  CLASS_ART, NPC_ART, ENEMY_ART, ENVIRONMENT_ART, EFFECT_ART, EFFECT_FRAMES,
  INGREDIENT_ART, UI_BAR_ART, drawSprite, drawSpriteCentered, getAssetImage,
  itemArtUrl, pillArtUrl,
} from "./assets.js";
import { CLASS_SPRITE_METADATA } from "./spriteai.js";

const VIEW_W = 480;
const VIEW_H = 270;

function visible(x, y, camera, pad = 80) {
  return x > camera.x - pad && x < camera.x + VIEW_W + pad && y > camera.y - pad && y < camera.y + VIEW_H + pad;
}

const directionRow = (direction) => direction === "up" ? 1 : direction === "left" || direction === "right" ? 2 : 0;
const loopFrame = (time, fps, count) => Math.floor(time * fps) % count;
const clamp01 = (value) => Math.max(0, Math.min(1, value));

// The approved class metadata remains the only source of player crop/scale data.
const playerVisualScale = (classId) => {
  const drawScale = CLASS_SPRITE_METADATA[classId]?.drawScale;
  return drawScale == null ? 1 : drawScale / 0.75;
};

const COLOR_SPRITES = {
  "#68d8ff": "blueWisp", "#79d9ff": "blueWisp", "#c28cff": "purpleWisp",
  "#e6b76a": "goldWisp", "#ffd36a": "goldWisp", "#75e6a0": "greenWisp",
  "#ff8a2a": "redWisp", "#e06b55": "redWisp",
};
const COLOR_MOTES = {
  "#68d8ff": "blueMote", "#79d9ff": "blueMote", "#c28cff": "purpleMote",
  "#e6b76a": "goldMote", "#ffd36a": "goldMote", "#75e6a0": "greenMote",
  "#ff8a2a": "redMote", "#e06b55": "redMote",
};
const spriteForColor = (color) => EFFECT_ART[COLOR_SPRITES[color] ?? "blueWisp"];
const moteForColor = (color) => EFFECT_ART[COLOR_MOTES[color] ?? "silverMote"];

function drawShadow(ctx, x, y, width = 26, height = 8, alpha = 0.25) {
  return drawSpriteCentered(ctx, EFFECT_ART.shadow, null, x, y + 1, width, height, {
    alpha, filter: "brightness(0)",
  });
}

function drawAmbientLight(ctx, game, camera, time) {
  for (const node of game.nodes ?? game.world.nodes) {
    if (!node.active || !visible(node.x, node.y, camera, 50)) continue;
    const color = INGREDIENTS[node.ingredient]?.color;
    drawSpriteCentered(ctx, spriteForColor(color), null, node.x - camera.x, node.y - camera.y - 8,
      42, 42, { alpha: 0.07 + Math.sin(time * 1.7 + node.x) * 0.018 });
  }
  const player = game.player;
  if (visible(player.x, player.y, camera, 60)) {
    const cls = CLASSES[player.classId] ?? CLASSES.sword;
    const scale = playerVisualScale(player.classId);
    drawSpriteCentered(ctx, spriteForColor(cls.color), null, player.x - camera.x, player.y - camera.y - 18 * scale,
      48 * scale, 54 * scale, { alpha: 0.055 + Math.sin(time * 2) * 0.012 });
  }
  for (const enemy of game.enemies) {
    if (!enemy.boss || enemy.dead || !visible(enemy.x, enemy.y, camera, 90)) continue;
    const color = enemy.kind === "heavenBoss" ? "#79d9ff" : enemy.kind === "fireSerpent" ? "#ff8a2a" : "#c28cff";
    drawSpriteCentered(ctx, spriteForColor(color), null, enemy.x - camera.x, enemy.y - camera.y - 28,
      66, 66, { alpha: 0.09 + Math.sin(time * 2.4 + enemy.x) * 0.02 });
  }
}

function sheetFrame(key, index) {
  const meta = EFFECT_FRAMES[key];
  const size = meta.frame;
  return { sx: index * size, sy: 0, sw: size, sh: size };
}

function drawAmbientMotes(ctx, game, camera, time, zone) {
  const color = zone.id === "swamp" ? "#c28cff" : zone.id === "peak" ? "#79d9ff" : zone.id === "town" ? "#ffd36a" : "#75e6a0";
  for (let i = 0; i < 36; i++) {
    const wx = (i * 137 + time * (4 + i % 5)) % game.worldWidth;
    const wy = (i * 83 + Math.sin(time * 0.45 + i) * 24 + game.worldHeight) % game.worldHeight;
    if (!visible(wx, wy, camera, 10)) continue;
    const size = i % 5 === 0 ? 5 : 3;
    drawSpriteCentered(ctx, moteForColor(color), null, wx - camera.x, wy - camera.y, size, size, {
      alpha: 0.2 + Math.sin(time * 2 + i) * 0.12,
    });
  }
  if (zone.id === "swamp") {
    const frame = sheetFrame("smoke", loopFrame(time, 10, EFFECT_FRAMES.smoke.count));
    for (let i = 0; i < 6; i++) {
      const x = ((i * 173 + time * 7) % (VIEW_W + 120)) - 60;
      const y = 35 + i * 37 + Math.sin(time + i) * 8;
      drawSpriteCentered(ctx, EFFECT_ART.smoke, frame, x, y, 108, 14, { alpha: 0.035 });
    }
  }
}

function drawClassSprite(ctx, player, x, y, time) {
  const art = CLASS_ART[player.classId] ?? NPC_ART[player.classId];
  if (!art) return false;
  const direction = player.direction ?? (player.facing < 0 ? "left" : "down");
  const attacking = (player.attackAnim ?? 0) > 0;
  const moving = !!player.moving && !attacking;
  const metadata = CLASS_SPRITE_METADATA[player.classId];
  if (metadata) {
    const action = attacking ? "attack" : moving ? "walk" : "idle";
    const clip = metadata.animations[action][direction] ?? metadata.animations[action].down;
    const progress = 1 - Math.max(0, Math.min(1, (player.attackAnim ?? 0) / 0.32));
    const frameIndex = attacking
      ? Math.min(clip.count - 1, Math.floor(progress * clip.count))
      : loopFrame(time, clip.fps, clip.count);
    const drawScale = metadata.drawScale ?? 1;
    return drawSprite(ctx, art.sheet, {
      sx: clip.x + frameIndex * clip.w, sy: clip.y, sw: clip.w, sh: clip.h,
    }, x, y, Math.round(clip.w * drawScale), Math.round(clip.h * drawScale), { flip: clip.flip });
  }
  if (!NPC_ART[player.classId]) return false;
  const row = directionRow(direction);
  const animationRow = attacking ? 9 + row : moving ? 3 + row : row;
  const frames = attacking ? 4 : moving ? 6 : 4;
  const fps = attacking ? 12 : moving ? 10 : 6;
  const frameIndex = attacking
    ? Math.min(3, Math.floor((1 - Math.min(1, player.attackAnim / 0.32)) * 4))
    : loopFrame(time, fps, frames);
  return drawSprite(ctx, art.sheet, {
    sx: frameIndex * 32, sy: animationRow * 32, sw: 32, sh: 32,
  }, x, y, 32, 32, { flip: direction === "left" });
}

function drawEnemySprite(ctx, e, x, y, time) {
  const art = ENEMY_ART[e.kind];
  if (!art) return false;
  const size = art.frame;
  const direction = e.direction ?? "down";
  const row = directionRow(direction);
  let animationRow, frames, fps, frameIndex;
  if (art.layout === "character") {
    const attacking = (e.attackAnim ?? 0) > 0;
    const hurt = e.hitFlash > 0;
    animationRow = hurt ? 12 + row : attacking ? 9 + row : e.moving ? 3 + row : row;
    frames = hurt ? 2 : attacking ? 4 : e.moving ? 6 : 4;
    fps = hurt ? 8 : attacking ? 12 : e.moving ? 10 : 6;
    frameIndex = attacking ? Math.min(3, Math.floor((1 - Math.min(1, e.attackAnim / 0.35)) * 4)) : loopFrame(time, fps, frames);
  } else {
    const attacking = (e.attackAnim ?? 0) > 0;
    const hurt = e.hitFlash > 0;
    animationRow = hurt ? 3 : attacking ? 2 : e.moving ? 1 : 0;
    frames = hurt ? 2 : 4;
    fps = hurt ? 8 : attacking ? 10 : e.moving ? 8 : 6;
    frameIndex = attacking ? Math.min(3, Math.floor((1 - Math.min(1, e.attackAnim / 0.35)) * 4)) : loopFrame(time, fps, frames);
  }
  drawShadow(ctx, x, y + 1, size === 64 ? 56 : 30, size === 64 ? 10 : 6, 0.28);
  return drawSprite(ctx, art.url, {
    sx: frameIndex * size, sy: animationRow * size, sw: size, sh: size,
  }, x, y, size * 1.25, size * 1.25, {
    flip: direction === "left",
    filter: e.hitFlash > 0 ? "brightness(1.8)" : undefined,
  });
}

function drawEnvironmentSprite(ctx, o, x, y) {
  const key = o.kind === "house" ? (o.variant ?? "cottage") : o.kind;
  const art = ENVIRONMENT_ART[key];
  if (!art) return false;
  drawShadow(ctx, x, y + 1, key.includes("tree") || key === "willow" ? 30 : 24, 7, 0.22);
  return drawSprite(ctx, art.url, null, x, y, null, null, { scale: art.scale ?? 1 });
}

export function drawScenery(ctx, o, camera) {
  if (!visible(o.x, o.y, camera, 100)) return;
  drawEnvironmentSprite(ctx, o, o.x - camera.x, o.y - camera.y);
}

export function drawNode(ctx, node, camera, time) {
  if (!visible(node.x, node.y, camera, 40)) return;
  const x = node.x - camera.x, y = node.y - camera.y;
  const art = INGREDIENT_ART[node.ingredient] ?? INGREDIENT_ART.ling_thao;
  drawShadow(ctx, x, y + 1, 20, 6, 0.22);
  const source = node.active ? art.active : art.inactive;
  const size = node.active ? 32 : 24;
  const bob = node.active ? Math.sin(time * 2 + node.x) * 1.5 : 0;
  if (node.active) {
    drawSpriteCentered(ctx, spriteForColor(INGREDIENTS[node.ingredient]?.color), null, x, y - 13,
      38, 38, { alpha: 0.1 + Math.sin(time * 3 + node.x) * 0.025 });
  }
  drawSprite(ctx, source, null, x, y + bob, size, size);
}

export function drawNpc(ctx, npc, camera, time) {
  if (!visible(npc.x, npc.y, camera, 60)) return;
  const x = npc.x - camera.x, y = npc.y - camera.y;
  drawShadow(ctx, x, y + 1, npc.type === "furnace" ? 42 : 24, 7, 0.25);
  if (npc.type === "furnace") {
    drawSprite(ctx, ENVIRONMENT_ART.forge.url, null, x, y + 2, null, null, { scale: 0.68 });
    return;
  }
  if (npc.type === "npc") {
    drawClassSprite(ctx, {
      classId: npc.npcId ?? npc.spriteClass ?? "elder", direction: "down", moving: false, attackAnim: 0,
    }, x, y, time);
  }
}

function drawBar(ctx, x, y, width, height, ratio, kind = "health") {
  const back = getAssetImage(UI_BAR_ART.back);
  const fill = getAssetImage(UI_BAR_ART[kind] ?? UI_BAR_ART.health);
  if (!back?.complete || !back.naturalWidth || !fill?.complete || !fill.naturalWidth) return;
  ctx.drawImage(back, 0, 0, back.naturalWidth, back.naturalHeight,
    Math.round(x - width / 2 - 1), Math.round(y - 1), width + 2, height + 2);
  const amount = clamp01(ratio);
  if (amount <= 0) return;
  ctx.drawImage(fill, 0, 0, Math.max(1, fill.naturalWidth * amount), fill.naturalHeight,
    Math.round(x - width / 2), Math.round(y), Math.max(1, width * amount), height);
}

export function drawPlayer(ctx, player, camera, time) {
  if (!visible(player.x, player.y, camera, 60)) return;
  const cls = CLASSES[player.classId] ?? CLASSES.sword;
  const x = player.x - camera.x, y = player.y - camera.y;
  const scale = playerVisualScale(player.classId);
  drawShadow(ctx, x, y + 2, 26 * scale, 8 * scale, 0.3);
  if (player.shield > 0) {
    drawSpriteCentered(ctx, EFFECT_ART.shield, null, x, y - 19 * scale,
      46 * scale, 52 * scale, { alpha: 0.35 + Math.sin(time * 6) * 0.1 });
  }
  if (!drawClassSprite(ctx, player, x, y, time)) return;
  const metadata = CLASS_SPRITE_METADATA[player.classId];
  const spriteHeight = Math.round((metadata?.frameHeight ?? 48) * (metadata?.drawScale ?? 1));
  const ratio = Math.min(1, (player.level % 10) / 10 || 1);
  drawBar(ctx, x, y - spriteHeight - 4, 20, 3, ratio, "xp");
}

export function drawEnemy(ctx, e, camera, time) {
  if (e.dead || !visible(e.x, e.y, camera, 90)) return;
  const x = e.x - camera.x, y = e.y - camera.y;
  drawEnemySprite(ctx, e, x, y, time);
  if (e.boss || e.hp < e.maxHp) {
    const width = e.boss ? 54 : 28;
    const yy = y - (e.boss ? 75 : e.kind === "golem" ? 54 : 43);
    drawBar(ctx, x, yy, width, 3, e.hp / e.maxHp, "health");
  }
  if (e.boss) {
    ctx.font = "8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2d49a";
    ctx.fillText(e.name.toUpperCase(), x, y - 82);
    ctx.textAlign = "start";
  }
}

export function drawTelegraph(ctx, t, camera) {
  if (!visible(t.x, t.y, camera, t.r + 30)) return;
  const progress = 1 - t.time / t.maxTime;
  const source = t.type === "fire" ? EFFECT_ART.runeFire : t.type === "shadow" ? EFFECT_ART.runeShadow : EFFECT_ART.runeHeaven;
  const scale = 0.7 + progress * 0.3;
  drawSpriteCentered(ctx, source, null, t.x - camera.x, t.y - camera.y,
    t.r * 2 * scale, t.r * 1.16 * scale, { alpha: 0.18 + progress * 0.5 });
}

export function drawProjectile(ctx, p, camera) {
  if (p.fxEffect || !visible(p.x, p.y, camera, 40)) return;
  const angle = Math.atan2(p.vy, p.vx);
  const size = p.boss ? 24 : 16;
  drawSpriteCentered(ctx, spriteForColor(p.color), null, p.x - camera.x, p.y - camera.y,
    size, size, { angle, alpha: 0.95 });
}

export function drawParticle(ctx, p, camera) {
  if (!visible(p.x, p.y, camera, 20)) return;
  const size = (p.size ?? 2) * 4;
  drawSpriteCentered(ctx, moteForColor(p.color), null, p.x - camera.x, p.y - camera.y,
    size, size, { alpha: clamp01(p.life / p.maxLife) });
}

export function drawLoot(ctx, loot, camera, time) {
  if (!visible(loot.x, loot.y, camera, 50)) return;
  const x = loot.x - camera.x, y = loot.y - camera.y;
  const color = loot.item
    ? loot.item.quality === "heaven" ? "#ffd36a" : loot.item.quality === "primordial" ? "#c28cff" : loot.item.quality === "mystic" ? "#68d8ff" : "#75e6a0"
    : "#68d8ff";
  drawShadow(ctx, x, y + 1, 24, 6, 0.25);
  drawSpriteCentered(ctx, spriteForColor(color), null, x, y - 13, 40, 40, {
    alpha: 0.12 + Math.sin(time * 3 + loot.x) * 0.035,
  });
  const icon = loot.kind === "pill" ? pillArtUrl(loot.pill) : itemArtUrl(loot.item);
  const bob = Math.sin(time * 3 + loot.x) * 2;
  // Unknown legacy items use an existing crystal sprite, never a drawn gem.
  drawSprite(ctx, icon ?? EFFECT_ART.crystalShard, null, x, y - 5 + bob, 28, 28);
}

export function drawFloaters(ctx, floaters, camera) {
  ctx.textAlign = "center";
  ctx.font = "bold 8px monospace";
  for (const f of floaters) {
    if (!visible(f.x, f.y, camera, 30)) continue;
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.fillStyle = "#101a1b";
    ctx.fillText(f.text, f.x - camera.x + 1, f.y - camera.y + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x - camera.x, f.y - camera.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "start";
}

function effectLayer(type) {
  return ["magicCircle", "shadowFlames", "shadowTendrils", "healingBloom", "iceCrystal", "crystalShard"].includes(type) ? "back" : "front";
}

function drawAssetEffect(ctx, effect, camera) {
  if (!visible(effect.x, effect.y, camera, 120)) return;
  const x = effect.x - camera.x, y = effect.y - camera.y;
  const age = effect.age;
  const angle = typeof effect.angle === "function" ? effect.angle() : effect.angle ?? 0;
  const fade = effect.ttl == null ? 1 : clamp01(1 - age / effect.ttl);
  switch (effect.type) {
    case "campfire": {
      const meta = EFFECT_FRAMES.campfire;
      drawSprite(ctx, EFFECT_ART.campfire, sheetFrame("campfire", loopFrame(age, meta.fps, meta.count)), x, y, 32, 32);
      break;
    }
    case "magicCircle": {
      const meta = EFFECT_FRAMES.magicCircle;
      drawSpriteCentered(ctx, EFFECT_ART.magicCircle, sheetFrame("magicCircle", loopFrame(age, meta.fps, meta.count)),
        x, y, 72, 72, { alpha: 0.55 * fade, angle: age * 0.35 });
      break;
    }
    case "swordSlash":
      drawSpriteCentered(ctx, EFFECT_ART.slash, null, x, y - 12, effect.options.radius ?? 44, effect.options.radius ?? 44,
        { angle, alpha: fade, composite: "lighter" });
      break;
    case "fireball":
      drawSpriteCentered(ctx, EFFECT_ART.fireball, null, x, y, effect.target?.boss ? 48 : 32, effect.target?.boss ? 48 : 32,
        { angle, alpha: 0.9 * fade, composite: "lighter" });
      break;
    case "shadowFlames":
      for (let i = 0; i < 3; i++) {
        drawSpriteCentered(ctx, EFFECT_ART.purpleWisp, null, x + (i - 1) * 12, y - 8 - i * 4,
          32 + i * 4, 32 + i * 4, { alpha: (0.35 + i * 0.12) * fade, angle: Math.sin(age * 3 + i) * 0.2 });
      }
      break;
    case "shadowTendrils":
      for (let i = 0; i < 3; i++) {
        drawSpriteCentered(ctx, EFFECT_ART.purpleMote, null, x + (i - 1) * 14, y - 20,
          10, 48, { alpha: 0.45 * fade, angle: (i - 1) * 0.3 + Math.sin(age * 2 + i) * 0.15 });
      }
      break;
    case "healingBloom":
      drawSprite(ctx, EFFECT_ART.healingCrystal, null, x, y, 32, 32, { alpha: fade });
      drawSpriteCentered(ctx, EFFECT_ART.greenWisp, null, x, y - 16, 48, 48, {
        alpha: 0.35 * fade, angle: age * 0.4,
      });
      break;
    case "iceCrystal":
      drawSprite(ctx, EFFECT_ART.iceCrystal, null, x, y, 32, 32, { alpha: 0.45 + Math.sin(age * 4) * 0.15 });
      break;
    case "crystalShard":
      drawSpriteCentered(ctx, EFFECT_ART.crystalShard, null, x, y - 12, 24, 24, {
        alpha: 0.35 + Math.sin(age * 4) * 0.15, angle: age * 0.8,
      });
      break;
    default: break;
  }
}

export class Renderer {
  constructor(canvas, world, groundCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.world = world;
    this.groundCanvas = groundCanvas;
  }

  drawEffectLayer(effects, camera, layer) {
    for (const effect of effects) {
      if (effect.dead || effectLayer(effect.type) !== layer) continue;
      if (effect.target) {
        if (effect.target.dead || effect.target.removed) { effect.dead = true; continue; }
        effect.x = effect.target.x;
        effect.y = effect.target.y;
      }
      drawAssetEffect(this.ctx, effect, camera);
    }
  }

  render(game) {
    const ctx = this.ctx, camera = game.camera, time = game.time;
    ctx.save();
    if (game.shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * game.shake * 5), Math.round((Math.random() - 0.5) * game.shake * 5));
    ctx.imageSmoothingEnabled = false;
    const cx = Math.max(0, Math.min(game.worldWidth - VIEW_W, camera.x));
    const cy = Math.max(0, Math.min(game.worldHeight - VIEW_H, camera.y));
    ctx.drawImage(this.groundCanvas, cx, cy, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    const zone = zoneAt(game.player.x, game.player.y);
    drawAmbientLight(ctx, game, camera, time);

    for (const t of game.telegraphs) drawTelegraph(ctx, t, camera);
    this.drawEffectLayer(game.effects, camera, "back");

    const drawables = [];
    for (const o of this.world.scenery) if (visible(o.x, o.y, camera, 100)) drawables.push({ y: o.y, kind: "scenery", value: o });
    for (const n of this.world.nodes) if (visible(n.x, n.y, camera, 50)) drawables.push({ y: n.y, kind: "node", value: n });
    for (const n of this.world.npcs) if (visible(n.x, n.y, camera, 60)) drawables.push({ y: n.y, kind: "npc", value: n });
    for (const l of game.loots) if (visible(l.x, l.y, camera, 50)) drawables.push({ y: l.y, kind: "loot", value: l });
    for (const e of game.enemies) if (!e.dead && visible(e.x, e.y, camera, 90)) drawables.push({ y: e.y, kind: "enemy", value: e });
    if (visible(game.player.x, game.player.y, camera, 60)) drawables.push({ y: game.player.y, kind: "player", value: game.player });
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) {
      if (d.kind === "scenery") drawScenery(ctx, d.value, camera);
      else if (d.kind === "node") drawNode(ctx, d.value, camera, time);
      else if (d.kind === "npc") drawNpc(ctx, d.value, camera, time);
      else if (d.kind === "loot") drawLoot(ctx, d.value, camera, time);
      else if (d.kind === "enemy") drawEnemy(ctx, d.value, camera, time);
      else drawPlayer(ctx, d.value, camera, time);
    }

    for (const p of game.projectiles) drawProjectile(ctx, p, camera);
    for (const p of game.particles) drawParticle(ctx, p, camera);
    drawFloaters(ctx, game.floaters, camera);
    this.drawEffectLayer(game.effects, camera, "front");
    drawAmbientMotes(ctx, game, camera, time, zone);
    ctx.restore();
  }
}

export { VIEW_W, VIEW_H };
