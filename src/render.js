import { createFrame, clearFrame, composite } from "./vendor/pixelfx/core/index.js";
import { CLASSES, INGREDIENTS, ZONES, zoneAt } from "./data.js";
import {
  CLASS_ART, ENEMY_ART, ENVIRONMENT_ART, drawSprite, itemArtUrl, pillArtUrl,
} from "./assets.js";
import { CLASS_SPRITE_METADATA } from "./spriteai.js";

const VIEW_W = 480;
const VIEW_H = 270;

const rect = (ctx, x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const ellipse = (ctx, x, y, rx, ry, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
const poly = (ctx, points, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(...points[0]); for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]); ctx.closePath(); ctx.fill(); };
const line = (ctx, x1, y1, x2, y2, color, width = 1) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(Math.round(x1), Math.round(y1)); ctx.lineTo(Math.round(x2), Math.round(y2)); ctx.stroke(); };

function visible(x, y, camera, pad = 80) {
  return x > camera.x - pad && x < camera.x + VIEW_W + pad && y > camera.y - pad && y < camera.y + VIEW_H + pad;
}

const directionRow = (direction) => direction === "up" ? 1 : direction === "left" || direction === "right" ? 2 : 0;
const loopFrame = (time, fps, count) => Math.floor(time * fps) % count;

function drawClassSprite(ctx, player, x, y, time) {
  const art = CLASS_ART[player.classId];
  if (!art) return false;
  const direction = player.direction ?? (player.facing < 0 ? "left" : "down");
  const attacking = (player.attackAnim ?? 0) > 0;
  const moving = !!player.moving && !attacking;
  const metadata = CLASS_SPRITE_METADATA[player.classId];
  if (metadata) {
    const action = attacking ? "attack" : moving ? "walk" : "idle";
    const clip = metadata.animations[action][direction] ?? metadata.animations[action].down;
    // Gameplay keeps its existing 0.32 s attack window; compress the source
    // clip into that window instead of changing combat timing.
    const progress = 1 - Math.max(0, Math.min(1, (player.attackAnim ?? 0) / 0.32));
    const frameIndex = attacking
      ? Math.min(clip.count - 1, Math.floor(progress * clip.count))
      : loopFrame(time, clip.fps, clip.count);
    return drawSprite(ctx, art.sheet, {
      sx: clip.x + frameIndex * clip.w, sy: clip.y, sw: clip.w, sh: clip.h,
    }, x, y, clip.w, clip.h, { flip: clip.flip });
  }
  const row = directionRow(direction);
  const animationRow = attacking ? 9 + row : moving ? 3 + row : row;
  const frames = attacking ? 4 : moving ? 6 : 4;
  const fps = attacking ? 12 : moving ? 10 : 6;
  const frameIndex = attacking
    ? Math.min(3, Math.floor((1 - Math.min(1, player.attackAnim / 0.32)) * 4))
    : loopFrame(time, fps, frames);
  return drawSprite(ctx, art.sheet, {
    sx: frameIndex * 32, sy: animationRow * 32, sw: 32, sh: 32,
  }, x, y, 48, 48, { flip: direction === "left" });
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
  const scale = size === 64 ? 1.25 : 1.25;
  const drawn = drawSprite(ctx, art.url, {
    sx: frameIndex * size, sy: animationRow * size, sw: size, sh: size,
  }, x, y, size * scale, size * scale, {
    flip: direction === "left",
    filter: e.hitFlash > 0 ? "brightness(1.8)" : undefined,
  });
  if (drawn) ellipse(ctx, x, y + 1, size === 64 ? 28 : 15, size === 64 ? 5 : 3, "#14251f");
  return drawn;
}

function drawEnvironmentSprite(ctx, o, x, y) {
  const key = o.kind === "house" ? (o.variant ?? "cottage") : o.kind;
  const art = ENVIRONMENT_ART[key];
  if (!art) return false;
  return drawSprite(ctx, art.url, null, x, y, null, null, { scale: art.scale ?? 1 });
}

function drawTree(ctx, o, sx, sy, time) {
  const sway = Math.sin(time * 0.7 + (o.seed ?? o.x)) * 1.2;
  ellipse(ctx, sx, sy + 1, 15, 4, "#14251f");
  rect(ctx, sx - 3, sy - 28, 6, 29, "#4b3d2d");
  rect(ctx, sx - 1, sy - 28, 2, 28, "#6b5134");
  const c = o.color ?? "#3e7255";
  ellipse(ctx, sx + sway, sy - 38, 19, 15, "#1c392d");
  ellipse(ctx, sx - 9 + sway, sy - 34, 12, 12, c);
  ellipse(ctx, sx + 8 + sway, sy - 39, 14, 13, c);
  ellipse(ctx, sx + sway, sy - 49, 12, 10, c);
  rect(ctx, sx - 8 + sway, sy - 51, 5, 3, "#6b9b68");
  rect(ctx, sx + 8 + sway, sy - 43, 4, 3, "#6b9b68");
}

function drawDeadTree(ctx, o, sx, sy, time) {
  const sway = Math.sin(time + o.x) * 0.8;
  ellipse(ctx, sx, sy + 1, 13, 3, "#181925");
  line(ctx, sx, sy, sx + sway, sy - 42, "#40384d", 5);
  line(ctx, sx + sway, sy - 27, sx - 15 + sway, sy - 39, "#40384d", 3);
  line(ctx, sx + sway, sy - 33, sx + 16 + sway, sy - 48, "#40384d", 3);
  line(ctx, sx - 14 + sway, sy - 39, sx - 20 + sway, sy - 46, "#655269", 2);
  line(ctx, sx + 15 + sway, sy - 48, sx + 20 + sway, sy - 55, "#655269", 2);
  rect(ctx, sx - 2, sy - 43, 3, 3, "#a178c2");
}

function drawPine(ctx, o, sx, sy, time) {
  const sway = Math.sin(time * 0.5 + o.x) * 1.5;
  ellipse(ctx, sx, sy + 1, 14, 3, "#17252c");
  rect(ctx, sx - 2, sy - 31, 4, 32, "#4b4535");
  poly(ctx, [[sx + sway, sy - 62], [sx - 19, sy - 25], [sx + 18, sy - 25]], "#263f46");
  poly(ctx, [[sx + sway, sy - 54], [sx - 16, sy - 34], [sx + 16, sy - 34]], o.color ?? "#4d6b70");
  poly(ctx, [[sx + sway, sy - 43], [sx - 20, sy - 17], [sx + 20, sy - 17]], "#35545a");
  line(ctx, sx - 12, sy - 25, sx + 10, sy - 25, "#6c8b88", 1);
}

function drawCrystal(ctx, o, sx, sy, time) {
  const pulse = 0.5 + Math.sin(time * 2 + o.x) * 0.2;
  ellipse(ctx, sx, sy + 1, 14, 3, "#17252c");
  ctx.globalAlpha = 0.18 + pulse * 0.12;
  ellipse(ctx, sx, sy - 20, 22, 28, "#79d9ff");
  ctx.globalAlpha = 1;
  poly(ctx, [[sx, sy - 48], [sx - 10, sy - 25], [sx - 6, sy - 3], [sx + 8, sy - 5], [sx + 11, sy - 29]], "#35556d");
  poly(ctx, [[sx, sy - 48], [sx - 2, sy - 25], [sx - 6, sy - 3], [sx - 10, sy - 25]], "#79d9ff");
  poly(ctx, [[sx, sy - 48], [sx + 8, sy - 27], [sx + 8, sy - 5], [sx + 2, sy - 22]], "#b4f2ff");
  rect(ctx, sx - 1, sy - 39, 2, 12, "#e4ffff");
}

function drawRock(ctx, o, sx, sy) {
  ellipse(ctx, sx, sy + 1, 15, 4, "#17251f");
  poly(ctx, [[sx - 14, sy], [sx - 11, sy - 15], [sx - 3, sy - 22], [sx + 11, sy - 16], [sx + 15, sy]], o.color ?? "#52715a");
  poly(ctx, [[sx - 11, sy - 15], [sx - 3, sy - 22], [sx + 2, sy - 12], [sx - 5, sy - 5]], "#71836a");
  line(ctx, sx + 2, sy - 12, sx + 10, sy - 5, "#34483d", 2);
}

function drawHouse(ctx, o, sx, sy) {
  const w = o.w ?? 76, h = o.h ?? 52;
  ellipse(ctx, sx, sy + 3, w * 0.62, 8, "#14251f");
  rect(ctx, sx - w / 2, sy - h, w, h, "#4b4236");
  rect(ctx, sx - w / 2 + 5, sy - h + 8, w - 10, h - 8, o.color ?? "#5b4c3d");
  poly(ctx, [[sx - w / 2 - 9, sy - h + 3], [sx, sy - h - 25], [sx + w / 2 + 9, sy - h + 3]], "#292d29");
  poly(ctx, [[sx - w / 2 - 5, sy - h + 1], [sx, sy - h - 20], [sx + w / 2 + 5, sy - h + 1]], "#6b5540");
  for (let i = -2; i <= 2; i++) line(ctx, sx + i * 13, sy - h - 13 + Math.abs(i) * 3, sx + i * 13 + 8, sy - h + 1, "#8a6c49", 1);
  rect(ctx, sx - 8, sy - 25, 16, 25, "#292d29");
  rect(ctx, sx - 5, sy - 21, 10, 21, "#3b3028");
  rect(ctx, sx - w / 2 + 12, sy - h + 17, 12, 11, "#d8b56a");
  rect(ctx, sx - w / 2 + 14, sy - h + 19, 8, 7, "#5b4c3d");
  rect(ctx, sx + w / 2 - 25, sy - h + 17, 12, 11, "#d8b56a");
  rect(ctx, sx + w / 2 - 23, sy - h + 19, 8, 7, "#5b4c3d");
  ellipse(ctx, sx + w / 2 - 4, sy - h + 13, 3, 4, "#ffd36a");
}

export function drawScenery(ctx, o, camera, time) {
  const sx = o.x - camera.x, sy = o.y - camera.y;
  if (!visible(o.x, o.y, camera, 100)) return;
  if (drawEnvironmentSprite(ctx, o, sx, sy)) return;
  switch (o.kind) {
    case "tree": drawTree(ctx, o, sx, sy, time); break;
    case "deadTree": drawDeadTree(ctx, o, sx, sy, time); break;
    case "pine": drawPine(ctx, o, sx, sy, time); break;
    case "crystal": drawCrystal(ctx, o, sx, sy, time); break;
    case "rock": drawRock(ctx, o, sx, sy); break;
    case "house": drawHouse(ctx, o, sx, sy); break;
    default: break;
  }
}

export function drawNode(ctx, node, camera, time) {
  if (!visible(node.x, node.y, camera, 40)) return;
  const x = node.x - camera.x, y = node.y - camera.y;
  const ingredient = INGREDIENTS[node.ingredient];
  const color = ingredient?.color ?? "#75e6a0";
  ellipse(ctx, x, y + 1, 10, 3, "#14251f");
  if (!node.active) {
    rect(ctx, x - 3, y - 4, 6, 4, "#41533e");
    return;
  }
  const sway = Math.sin(time * 2 + node.x) * 1.5;
  ctx.globalAlpha = 0.16 + Math.sin(time * 3 + node.x) * 0.05;
  ellipse(ctx, x, y - 13, 18, 20, color);
  ctx.globalAlpha = 1;
  line(ctx, x, y, x + sway, y - 22, "#4d8b58", 2);
  poly(ctx, [[x, y - 10], [x - 10, y - 17], [x - 3, y - 18]], "#75b96c");
  poly(ctx, [[x + sway, y - 15], [x + 10, y - 22], [x + 4, y - 23]], "#75b96c");
  ellipse(ctx, x + sway, y - 24, 5, 4, color);
  rect(ctx, x - 1 + sway, y - 26, 3, 3, "#effff0");
  if (node.ingredient === "thach_tinh" || node.ingredient === "thien_dia_hoa") {
    poly(ctx, [[x + 7, y - 4], [x + 4, y - 15], [x + 10, y - 22], [x + 14, y - 10]], color);
  }
}

export function drawNpc(ctx, npc, camera, time) {
  if (!visible(npc.x, npc.y, camera, 60)) return;
  const x = npc.x - camera.x, y = npc.y - camera.y;
  if (npc.type === "furnace" && drawSprite(ctx, ENVIRONMENT_ART.forge.url, null, x, y + 2, null, null, { scale: 0.68 })) return;
  if (npc.type === "npc" && drawClassSprite(ctx, { classId: "elder", direction: "down", moving: false, attackAnim: 0 }, x, y, time)) return;
  if (npc.type === "furnace") {
    ellipse(ctx, x, y + 2, 22, 5, "#14251f");
    rect(ctx, x - 17, y - 25, 34, 25, "#4c4b43");
    rect(ctx, x - 20, y - 29, 40, 6, "#747056");
    rect(ctx, x - 11, y - 17, 22, 12, "#252a28");
    const flame = Math.sin(time * 8) * 2;
    poly(ctx, [[x - 8, y - 7], [x - 5, y - 20 - flame], [x, y - 12], [x + 5, y - 24 + flame], [x + 9, y - 7]], "#f2561d");
    poly(ctx, [[x - 4, y - 7], [x, y - 18 + flame], [x + 4, y - 7]], "#ffd36a");
    ctx.globalAlpha = 0.18;
    ellipse(ctx, x, y - 18, 30, 27, "#ff8a2a");
    ctx.globalAlpha = 1;
    return;
  }
  ellipse(ctx, x, y + 1, 12, 3, "#14251f");
  poly(ctx, [[x - 10, y - 25], [x + 10, y - 25], [x + 14, y], [x - 14, y]], "#5c526d");
  rect(ctx, x - 6, y - 36, 12, 12, "#d7b58c");
  rect(ctx, x - 7, y - 39, 14, 5, "#d8d2c0");
  rect(ctx, x - 4, y - 32, 2, 2, "#292d29");
  rect(ctx, x + 3, y - 32, 2, 2, "#292d29");
  line(ctx, x + 13, y - 3, x + 18, y - 43, "#8a6c49", 2);
  ellipse(ctx, x + 18, y - 45, 4, 4, "#d8b56a");
  if (Math.sin(time * 2) > 0.7) rect(ctx, x - 1, y - 48, 2, 2, "#ffd36a");
}

export function drawPlayer(ctx, player, camera, time, stats) {
  if (!visible(player.x, player.y, camera, 60)) return;
  const cls = CLASSES[player.classId] ?? CLASSES.sword;
  const x = player.x - camera.x, y = player.y - camera.y;
  const moving = player.moving ? Math.sin(time * 12) * 1.5 : 0;
  const facing = player.facing ?? 1;
  ellipse(ctx, x, y + 2, 13, 4, "#101c19");
  if (player.shield > 0) {
    ctx.globalAlpha = 0.3 + Math.sin(time * 6) * 0.1;
    ellipse(ctx, x, y - 19, 23, 29, cls.color);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = cls.soft;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y - 19, 20, 26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (drawClassSprite(ctx, player, x, y, time)) {
    const spriteHeight = CLASS_SPRITE_METADATA[player.classId]?.frameHeight ?? 48;
    rect(ctx, x - 10, y - spriteHeight - 4, 20, 3, "#14251f");
    rect(ctx, x - 9, y - spriteHeight - 3, 18 * Math.min(1, (player.level % 10) / 10 || 1), 1, cls.color);
    return;
  }
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + moving));
  ctx.scale(facing < 0 ? -1 : 1, 1);
  // legs and robe
  rect(ctx, -7, -9, 5, 9, "#252c2c");
  rect(ctx, 3, -9, 5, 9, "#252c2c");
  poly(ctx, [[-10, -27], [9, -27], [13, -7], [-13, -7]], "#26343a");
  poly(ctx, [[-8, -26], [7, -26], [10, -9], [-10, -9]], cls.color);
  poly(ctx, [[-7, -24], [0, -24], [-3, -10], [-9, -10]], cls.soft);
  rect(ctx, -11, -15, 22, 3, "#d8b56a");
  // arms and head
  rect(ctx, -14, -25, 5, 15, cls.color);
  rect(ctx, 10, -25, 5, 15, cls.color);
  rect(ctx, -6, -38, 12, 12, "#d7b58c");
  rect(ctx, -7, -41, 14, 5, "#202b2d");
  rect(ctx, -8, -38, 3, 8, "#202b2d");
  rect(ctx, 5, -35, 2, 2, "#17252a");
  rect(ctx, -3, -35, 2, 2, "#17252a");
  // class weapon / focus
  if (player.classId === "sword") {
    line(ctx, 13, -20, 23, -42, "#d9f7ff", 2);
    line(ctx, 12, -20, 17, -17, "#d8b56a", 2);
    rect(ctx, 22, -44, 2, 4, "#ffffff");
  } else if (player.classId === "shadow") {
    line(ctx, 13, -18, 22, -37, "#6e4b91", 3);
    ellipse(ctx, 23, -39, 4, 4, cls.color);
    rect(ctx, 22, -41, 2, 2, "#ffffff");
  } else if (player.classId === "body") {
    rect(ctx, 12, -23, 8, 8, "#d7b58c");
    rect(ctx, 14, -25, 6, 3, cls.soft);
  } else {
    rect(ctx, 13, -20, 8, 10, "#d8b56a");
    rect(ctx, 15, -23, 4, 4, cls.color);
    ellipse(ctx, 17, -15, 4, 3, cls.soft);
  }
  ctx.restore();
  // tiny level marker
  rect(ctx, x - 10, y - 48, 20, 3, "#14251f");
  rect(ctx, x - 9, y - 47, 18 * Math.min(1, (player.level % 10) / 10 || 1), 1, cls.color);
}

function drawWolf(ctx, e, x, y, time, flash) {
  const c = flash ? "#ffffff" : "#69745f", dark = flash ? "#ffffff" : "#35433b";
  const step = Math.sin(time * 10 + e.x) * 2;
  ellipse(ctx, x, y + 1, 16, 3, "#14251f");
  rect(ctx, x - 12, y - 13 + step, 5, 13, dark);
  rect(ctx, x + 7, y - 13 - step, 5, 13, dark);
  ellipse(ctx, x, y - 15, 16, 9, c);
  poly(ctx, [[x + 8, y - 20], [x + 20, y - 25], [x + 25, y - 18], [x + 17, y - 11], [x + 8, y - 13]], c);
  poly(ctx, [[x + 14, y - 24], [x + 17, y - 32], [x + 21, y - 23]], dark);
  rect(ctx, x + 20, y - 21, 3, 2, "#ffd36a");
  line(ctx, x - 13, y - 17, x - 24, y - 25 + step, dark, 4);
}

function drawShadow(ctx, e, x, y, time, flash, boss = false) {
  const s = boss ? 1.45 : 1;
  const c = flash ? "#ffffff" : boss ? "#624778" : "#4b3e61";
  const hover = Math.sin(time * 3 + e.x) * 2;
  ellipse(ctx, x, y + 1, 15 * s, 4 * s, "#14151f");
  ctx.globalAlpha = 0.2;
  ellipse(ctx, x, y - 20 * s + hover, 23 * s, 27 * s, "#b28cff");
  ctx.globalAlpha = 1;
  poly(ctx, [[x - 11 * s, y - 30 * s + hover], [x + 11 * s, y - 30 * s + hover], [x + 16 * s, y - 3], [x - 16 * s, y - 3]], c);
  ellipse(ctx, x, y - 34 * s + hover, 10 * s, 11 * s, flash ? "#ffffff" : "#2b2539");
  poly(ctx, [[x - 9 * s, y - 38 * s + hover], [x - 15 * s, y - 48 * s + hover], [x - 3 * s, y - 42 * s + hover]], c);
  poly(ctx, [[x + 9 * s, y - 38 * s + hover], [x + 15 * s, y - 48 * s + hover], [x + 3 * s, y - 42 * s + hover]], c);
  rect(ctx, x - 6 * s, y - 35 * s + hover, 3 * s, 2 * s, "#e0b6ff");
  rect(ctx, x + 4 * s, y - 35 * s + hover, 3 * s, 2 * s, "#e0b6ff");
  if (boss) {
    line(ctx, x - 15 * s, y - 15, x - 26 * s, y - 2 + Math.sin(time * 4) * 4, "#8e63b5", 3);
    line(ctx, x + 15 * s, y - 15, x + 26 * s, y - 2 - Math.sin(time * 4) * 4, "#8e63b5", 3);
  }
}

function drawGolem(ctx, e, x, y, time, flash) {
  const c = flash ? "#ffffff" : "#66717a", dark = flash ? "#ffffff" : "#3c4852";
  const step = Math.sin(time * 5 + e.x) * 1.5;
  ellipse(ctx, x, y + 2, 20, 4, "#14251f");
  rect(ctx, x - 13, y - 12 + step, 8, 12, dark);
  rect(ctx, x + 5, y - 12 - step, 8, 12, dark);
  poly(ctx, [[x - 17, y - 35], [x + 15, y - 38], [x + 20, y - 10], [x - 18, y - 9]], c);
  rect(ctx, x - 25, y - 32, 9, 22, dark);
  rect(ctx, x + 17, y - 34, 9, 22, dark);
  rect(ctx, x - 10, y - 46, 20, 13, c);
  rect(ctx, x - 7, y - 42, 4, 3, "#79d9ff");
  rect(ctx, x + 4, y - 42, 4, 3, "#79d9ff");
  rect(ctx, x - 4, y - 28, 8, 8, "#79d9ff");
  line(ctx, x - 15, y - 20, x + 14, y - 28, dark, 2);
}

function drawFireSerpent(ctx, e, x, y, time, flash) {
  const c = flash ? "#ffffff" : "#b64e32", dark = flash ? "#ffffff" : "#632d2a";
  const sway = Math.sin(time * 3) * 4;
  ellipse(ctx, x, y + 2, 29, 6, "#271c1b");
  ctx.globalAlpha = 0.2; ellipse(ctx, x, y - 25, 38, 38, "#ff8a2a"); ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) ellipse(ctx, x - 20 + i * 12, y - 8 - i * 5, 13, 8, i % 2 ? c : dark);
  poly(ctx, [[x + 4, y - 22], [x + 23 + sway, y - 48], [x + 34 + sway, y - 38], [x + 19, y - 15]], c);
  poly(ctx, [[x + 20 + sway, y - 47], [x + 26 + sway, y - 60], [x + 31 + sway, y - 45]], "#ffd36a");
  rect(ctx, x + 25 + sway, y - 43, 4, 3, "#fff3a6");
  line(ctx, x + 29 + sway, y - 35, x + 39 + sway, y - 29, "#ff8a2a", 2);
}

function drawHeavenBoss(ctx, e, x, y, time, flash) {
  const c = flash ? "#ffffff" : "#527584", hover = Math.sin(time * 2) * 3;
  ellipse(ctx, x, y + 2, 28, 5, "#14251f");
  ctx.globalAlpha = 0.22; ellipse(ctx, x, y - 34 + hover, 40, 43, "#79d9ff"); ctx.globalAlpha = 1;
  ctx.strokeStyle = "#8deaff"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y - 48 + hover, 25, 8, 0, 0, Math.PI * 2); ctx.stroke();
  poly(ctx, [[x - 17, y - 38 + hover], [x + 17, y - 38 + hover], [x + 23, y - 4], [x - 23, y - 4]], c);
  rect(ctx, x - 10, y - 54 + hover, 20, 17, "#9bb7ba");
  rect(ctx, x - 13, y - 58 + hover, 26, 5, "#d8b56a");
  rect(ctx, x - 7, y - 48 + hover, 4, 3, "#e4ffff");
  rect(ctx, x + 4, y - 48 + hover, 4, 3, "#e4ffff");
  line(ctx, x - 20, y - 30 + hover, x - 32, y - 7, "#79d9ff", 3);
  line(ctx, x + 20, y - 30 + hover, x + 32, y - 7, "#79d9ff", 3);
  rect(ctx, x - 4, y - 27 + hover, 8, 8, "#ffd36a");
}

export function drawEnemy(ctx, e, camera, time) {
  if (e.dead || !visible(e.x, e.y, camera, 90)) return;
  const x = e.x - camera.x, y = e.y - camera.y;
  const flash = e.hitFlash > 0;
  if (!drawEnemySprite(ctx, e, x, y, time)) {
    switch (e.kind) {
      case "wolf": drawWolf(ctx, e, x, y, time, flash); break;
      case "shadow": drawShadow(ctx, e, x, y, time, flash); break;
      case "golem": drawGolem(ctx, e, x, y, time, flash); break;
      case "fireSerpent": drawFireSerpent(ctx, e, x, y, time, flash); break;
      case "shadowBoss": drawShadow(ctx, e, x, y, time, flash, true); break;
      case "heavenBoss": drawHeavenBoss(ctx, e, x, y, time, flash); break;
      default: drawWolf(ctx, e, x, y, time, flash);
    }
  }
  if (e.boss || e.hp < e.maxHp) {
    const w = e.boss ? 54 : 28, yy = y - (e.boss ? 75 : e.kind === "golem" ? 54 : 43);
    rect(ctx, x - w / 2 - 1, yy - 1, w + 2, 5, "#101a1b");
    rect(ctx, x - w / 2, yy, w * Math.max(0, e.hp / e.maxHp), 3, e.boss ? "#e06b55" : "#d8b56a");
  }
  if (e.boss) {
    ctx.font = "8px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2d49a";
    ctx.fillText(e.name.toUpperCase(), x, y - 82);
    ctx.textAlign = "start";
  }
}

export function drawTelegraph(ctx, t, camera, time) {
  const x = t.x - camera.x, y = t.y - camera.y;
  if (!visible(t.x, t.y, camera, t.r + 30)) return;
  const k = 1 - t.time / t.maxTime;
  ctx.globalAlpha = 0.12 + k * 0.18;
  ellipse(ctx, x, y, t.r, t.r * 0.58, t.color ?? "#e06b55");
  ctx.globalAlpha = 0.8;
  ctx.strokeStyle = t.color ?? "#e06b55";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.ellipse(x, y, t.r * (0.7 + k * 0.3), t.r * 0.58 * (0.7 + k * 0.3), 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
}

export function drawProjectile(ctx, p, camera, time) {
  if (p.fxEffect) return;
  const x = p.x - camera.x, y = p.y - camera.y;
  if (!visible(p.x, p.y, camera, 40)) return;
  const color = p.color ?? "#68d8ff";
  const angle = Math.atan2(p.vy, p.vx);
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.globalAlpha = 0.25; ellipse(ctx, -8, 0, 18, 7, color); ctx.globalAlpha = 1;
  line(ctx, -17, 0, -3, 0, color, p.boss ? 4 : 2);
  ellipse(ctx, 0, 0, p.boss ? 7 : 4, p.boss ? 6 : 4, color);
  rect(ctx, -1, -2, 3, 3, "#ffffff");
  ctx.restore();
}

export function drawParticle(ctx, p, camera) {
  const x = p.x - camera.x, y = p.y - camera.y;
  if (!visible(p.x, p.y, camera, 20)) return;
  ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
  rect(ctx, x, y, p.size ?? 2, p.size ?? 2, p.color);
  ctx.globalAlpha = 1;
}

export function drawLoot(ctx, loot, camera, time) {
  if (!visible(loot.x, loot.y, camera, 50)) return;
  const x = loot.x - camera.x, y = loot.y - camera.y;
  const color = loot.item ? (loot.item.quality === "heaven" ? "#ffd36a" : loot.item.quality === "primordial" ? "#c58cff" : loot.item.quality === "mystic" ? "#68bfff" : "#72d6a0") : "#68d8ff";
  ellipse(ctx, x, y + 1, 12, 3, "#14251f");
  ctx.globalAlpha = 0.18 + Math.sin(time * 3 + loot.x) * 0.06;
  ellipse(ctx, x, y - 13, 20, 22, color);
  ctx.globalAlpha = 1;
  const icon = loot.kind === "pill" ? pillArtUrl(loot.pill) : itemArtUrl(loot.item);
  const bob = Math.sin(time * 3 + loot.x) * 2;
  if (icon && drawSprite(ctx, icon, null, x, y - 5 + bob, 28, 28)) return;
  // pixelfx supplies the animated gem; this small base keeps the pickup grounded.
  poly(ctx, [[x, y - 28], [x - 7, y - 15], [x - 4, y - 3], [x + 6, y - 5], [x + 8, y - 18]], color);
  poly(ctx, [[x, y - 28], [x - 1, y - 13], [x - 4, y - 3], [x - 7, y - 15]], "#e4ffff");
  rect(ctx, x - 1, y - 23, 2, 8, "#ffffff");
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

export class Renderer {
  constructor(canvas, world, groundCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.world = world;
    this.groundCanvas = groundCanvas;
    this.backFrame = createFrame(VIEW_W, VIEW_H);
    this.frontFrame = createFrame(VIEW_W, VIEW_H);
    this.backCanvas = document.createElement("canvas");
    this.frontCanvas = document.createElement("canvas");
    this.backCanvas.width = this.frontCanvas.width = VIEW_W;
    this.backCanvas.height = this.frontCanvas.height = VIEW_H;
    this.backCtx = this.backCanvas.getContext("2d");
    this.frontCtx = this.frontCanvas.getContext("2d");
    this.backImage = this.backCtx.createImageData(VIEW_W, VIEW_H);
    this.frontImage = this.frontCtx.createImageData(VIEW_W, VIEW_H);
  }

  drawEffectLayer(effects, camera, layer) {
    const frame = layer === "back" ? this.backFrame : this.frontFrame;
    const target = layer === "back" ? this.backCtx : this.frontCtx;
    const image = layer === "back" ? this.backImage : this.frontImage;
    target.clearRect(0, 0, VIEW_W, VIEW_H);
    if (!effects.some((effect) => !effect.dead)) return;
    clearFrame(frame);
    for (const effect of effects) {
      if (effect.dead) continue;
      if (effect.target) {
        if (effect.target.dead || effect.target.removed) { effect.dead = true; continue; }
        effect.x = effect.target.x;
        effect.y = effect.target.y;
      }
      effect.fx.options.x = effect.x - camera.x;
      effect.fx.options.y = effect.y - camera.y;
      if (typeof effect.angle === "function") effect.fx.options.angle = effect.angle();
      else if (effect.angle !== undefined) effect.fx.options.angle = effect.angle;
      effect.fx.draw(frame, layer);
    }
    composite(frame, image.data, null);
    target.putImageData(image, 0, 0);
    this.ctx.drawImage(layer === "back" ? this.backCanvas : this.frontCanvas, 0, 0);
  }

  render(game) {
    const ctx = this.ctx, camera = game.camera, time = game.time;
    ctx.save();
    if (game.shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * game.shake * 5), Math.round((Math.random() - 0.5) * game.shake * 5));
    ctx.imageSmoothingEnabled = false;
    const cx = Math.max(0, Math.min(game.worldWidth - VIEW_W, camera.x));
    const cy = Math.max(0, Math.min(game.worldHeight - VIEW_H, camera.y));
    ctx.drawImage(this.groundCanvas, cx, cy, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    // A subtle region tint unifies the pixel art without hiding the ground detail.
    const zone = zoneAt(game.player.x, game.player.y);
    ctx.globalAlpha = 0.035;
    rect(ctx, 0, 0, VIEW_W, VIEW_H, zone.accent);
    ctx.globalAlpha = 1;

    for (const t of game.telegraphs) drawTelegraph(ctx, t, camera, time);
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
      if (d.kind === "scenery") drawScenery(ctx, d.value, camera, time);
      else if (d.kind === "node") drawNode(ctx, d.value, camera, time);
      else if (d.kind === "npc") drawNpc(ctx, d.value, camera, time);
      else if (d.kind === "loot") drawLoot(ctx, d.value, camera, time);
      else if (d.kind === "enemy") drawEnemy(ctx, d.value, camera, time);
      else drawPlayer(ctx, d.value, camera, time, game.stats);
    }

    for (const p of game.projectiles) drawProjectile(ctx, p, camera, time);
    for (const p of game.particles) drawParticle(ctx, p, camera);
    drawFloaters(ctx, game.floaters, camera);
    this.drawEffectLayer(game.effects, camera, "front");

    // Fireflies and drifting leaves are deliberately sparse, so combat remains readable.
    for (let i = 0; i < 18; i++) {
      const wx = (i * 137 + time * (5 + i % 3)) % game.worldWidth;
      const wy = (i * 83 + Math.sin(time * 0.5 + i) * 20 + game.worldHeight) % game.worldHeight;
      if (!visible(wx, wy, camera, 10)) continue;
      const x = wx - camera.x, y = wy - camera.y;
      ctx.globalAlpha = 0.25 + Math.sin(time * 2 + i) * 0.2;
      rect(ctx, x, y, 1, 1, zone.id === "swamp" ? "#c28cff" : zone.id === "peak" ? "#79d9ff" : "#d8e88a");
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}

export { VIEW_W, VIEW_H };
