import { WORLD, ZONES, zoneAt } from "./data.js";
import {
  TERRAIN_ART, ENVIRONMENT_ART, GROUND_DETAIL_ART, getAssetImage, drawSprite, drawSpriteCentered,
} from "./assets.js";

export function mulberry32(seed) {
  return function random() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const distance = (a, b, x, y) => Math.hypot(a - x, b - y);
const pointSegmentDistance = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

const PATHS = [
  [[250, 220], [390, 250], [540, 260], [780, 280]],
  [[780, 280], [790, 520], [780, 780]],
  [[780, 280], [1040, 300], [1180, 420], [1380, 500]],
  [[780, 780], [1040, 760], [1180, 650], [1380, 500]],
];

function nearPath(x, y, padding = 30) {
  return PATHS.some((path) => path.some((point, i) => i < path.length - 1 && pointSegmentDistance(x, y, ...point, ...path[i + 1]) < padding));
}

export function generateWorld() {
  const rng = mulberry32(200200);
  const scenery = [];
  const obstacles = [];
  const nodes = [];
  const pools = [
    { x: 625, y: 710, rx: 55, ry: 24 }, { x: 895, y: 835, rx: 72, ry: 28 },
    { x: 690, y: 905, rx: 42, ry: 18 }, { x: 965, y: 650, rx: 35, ry: 17 },
  ];

  const add = (item, solid = true) => {
    scenery.push(item);
    if (solid) obstacles.push({ x: item.x, y: item.y + (item.kind === "house" ? 12 : 0), r: item.r ?? 12 });
  };
  const canPlace = (x, y, padding = 28) => {
    if (x < 35 || y < 45 || x > WORLD.width - 35 || y > WORLD.height - 30) return false;
    if (nearPath(x, y, padding)) return false;
    if (distance(x, y, 250, 285) < 85 || distance(x, y, 780, 280) < 75 || distance(x, y, 780, 780) < 75 || distance(x, y, 1380, 500) < 100) return false;
    return !obstacles.some((o) => distance(x, y, o.x, o.y) < o.r + padding);
  };

  // Sơn môn: a small, readable hub with roofs, a furnace and a warm plaza.
  add({ kind: "house", variant: "cottage", x: 115, y: 120, w: 82, h: 54, r: 32, color: "#5b4c3d" });
  add({ kind: "house", variant: "tower", x: 370, y: 125, w: 76, h: 52, r: 30, color: "#4c5144" });
  add({ kind: "house", variant: "cottage", x: 105, y: 330, w: 72, h: 48, r: 28, color: "#514639" });
  add({ kind: "house", variant: "forge", x: 385, y: 330, w: 72, h: 48, r: 28, color: "#4b5044" });
  add({ kind: "pillar", x: 185, y: 155, r: 10 });
  add({ kind: "pillar", x: 315, y: 155, r: 10 });
  add({ kind: "tree", x: 55, y: 230, r: 12, color: "#3b6650" });
  add({ kind: "tree", x: 430, y: 230, r: 12, color: "#3b6650" });
  add({ kind: "tree", x: 210, y: 75, r: 11, color: "#3b6650" });

  // Linh Khí Cốc: dense, luminous forest.
  for (let i = 0; i < 42; i++) {
    const x = 515 + rng() * 530, y = 45 + rng() * 475;
    if (!canPlace(x, y, 22)) continue;
    const roll = rng();
    const kind = roll > 0.78 ? "treeBig" : roll > 0.22 ? "tree" : roll < 0.08 ? "mushroom" : "rock";
    add({ kind, x, y, r: 9 + rng() * 7, color: rng() > 0.5 ? "#3e7255" : "#52715a", seed: rng() * 100 });
  }
  // U Minh Đầm: dead trees and dark stones around the pools.
  for (let i = 0; i < 30; i++) {
    const x = 515 + rng() * 530, y = 595 + rng() * 370;
    if (!canPlace(x, y, 22) || pools.some((p) => distance(x, y, p.x, p.y) < p.rx + 20)) continue;
    const roll = rng();
    const kind = roll > 0.65 ? "willow" : roll > 0.35 ? "deadTree" : "rock";
    add({ kind, x, y, r: 10 + rng() * 8, color: rng() > 0.5 ? "#51445f" : "#4b5260", seed: rng() * 100 });
  }
  // Thiên Địa Phong: wind-bent pines and bright mineral crystals.
  for (let i = 0; i < 40; i++) {
    const x = 1120 + rng() * 515, y = 45 + rng() * 910;
    if (!canPlace(x, y, 24)) continue;
    const roll = rng();
    const kind = roll > 0.72 ? "snowPine" : roll > 0.28 ? "pine" : "crystal";
    add({ kind, x, y, r: 10 + rng() * 8, color: rng() > 0.5 ? "#4d6b70" : "#66829a", seed: rng() * 100 });
  }

  const herb = (id, ingredient, x, y) => nodes.push({ id, ingredient, x, y, active: true, respawn: 0 });
  herb("herb-v1", "ling_thao", 580, 170);
  herb("herb-v2", "ling_thao", 680, 430);
  herb("herb-v3", "ling_thao", 905, 175);
  herb("herb-v4", "ling_thao", 955, 440);
  herb("herb-v5", "ling_thao", 555, 350);
  herb("herb-v6", "tu_linh_qua", 835, 490);
  herb("herb-v7", "tu_linh_qua", 625, 300);
  herb("herb-s1", "u_minh_hoa", 590, 675);
  herb("herb-s2", "u_minh_hoa", 915, 715);
  herb("herb-s3", "ling_thao", 705, 885);
  herb("herb-s4", "u_minh_hoa", 950, 885);
  herb("herb-p1", "thach_tinh", 1190, 190);
  herb("herb-p2", "thien_dia_hoa", 1535, 790);
  herb("herb-p3", "thach_tinh", 1515, 210);
  herb("herb-p4", "thien_dia_hoa", 1240, 835);

  return {
    scenery, obstacles, nodes, pools,
    npcs: [
      { id: "furnace", type: "furnace", name: "Luyện Đan Lô", x: 250, y: 175 },
      { id: "elder", type: "npc", name: "Thanh Vân Cổ", spriteClass: "elder", npcId: "elder", x: 325, y: 250 },
      { id: "valley-guide", type: "npc", name: "Tiểu Đồng Linh Khí", spriteClass: "alchemist", npcId: "valley-guide", x: 560, y: 280 },
      { id: "swamp-guide", type: "npc", name: "U Minh Thám Tử", spriteClass: "shadow", npcId: "swamp-guide", x: 850, y: 780 },
      { id: "peak-guide", type: "npc", name: "Thiên Địa Sứ Giả", spriteClass: "body", npcId: "peak-guide", x: 1250, y: 500 },
    ],
  };
}


function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}


const GROUND_TILE = 32;


const inEllipse = (x, y, cx, cy, rx, ry) =>
  ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

export function terrainZoneAt(x, y) {
  // Tile centers on the last row/column can be exactly at or beyond WORLD's
  // edge because 1680×1000 is not divisible by 32. Clamp only for art selection.
  const px = Math.max(0, Math.min(WORLD.width - 1, x));
  const py = Math.max(0, Math.min(WORLD.height - 1, y));
  const zone = zoneAt(px, py);
  // The town rectangle ends at y=400, while the world continues to y=1000.
  // Extend the adjacent valley/swamp biome through that otherwise uncovered
  // strip instead of letting zoneAt's gameplay fallback paint it as town.
  if (zone.id === "town" && px < ZONES[0].x + ZONES[0].w && py >= ZONES[0].y + ZONES[0].h) {
    return zoneAt(ZONES[0].x + ZONES[0].w, py);
  }
  return zone;
}

function isSecondaryGround(world, x, y) {
  if (nearPath(x, y, 18)) return true;
  if (inEllipse(x, y, 250, 245, 105, 66)) return true;
  if (x >= 218 && x <= 282 && y >= 157 && y <= 193) return true;
  return world.pools.some((p) => inEllipse(x, y, p.x, p.y, p.rx, p.ry));
}

/** Select a match-corners atlas tile without touching the canvas. */
export function terrainTileFor(world, x, y) {
  const corners = [
    isSecondaryGround(world, x, y),
    isSecondaryGround(world, x + GROUND_TILE, y),
    isSecondaryGround(world, x, y + GROUND_TILE),
    isSecondaryGround(world, x + GROUND_TILE, y + GROUND_TILE),
  ];
  const count = corners.filter(Boolean).length;
  const variant = Math.floor(hash(x / GROUND_TILE, y / GROUND_TILE) * 4) % 4;
  if (count === 0) {
    const decorated = hash(y / GROUND_TILE, x / GROUND_TILE) > 0.85;
    return { row: 0, column: (decorated ? 4 : 0) + variant };
  }
  if (count === 4) return { row: 3, column: variant };
  const index = (Number(corners[0]) << 3) | (Number(corners[1]) << 2) |
    (Number(corners[2]) << 1) | Number(corners[3]);
  return { row: 1 + Math.floor(index / 8), column: index % 8 };
}



function drawWaterPool(ctx, image, pool) {
  if (!image?.complete || !image.naturalWidth) return;
  ctx.save();
  // Clipping only preserves the gameplay pool shape; every visible pixel comes
  // from the pack's existing water sprite sheet.
  ctx.beginPath();
  ctx.ellipse(pool.x, pool.y, pool.rx, pool.ry, 0, 0, Math.PI * 2);
  ctx.clip();
  for (let y = pool.y - pool.ry; y < pool.y + pool.ry; y += GROUND_TILE) {
    for (let x = pool.x - pool.rx; x < pool.x + pool.rx; x += GROUND_TILE) {
      ctx.drawImage(image, 0, 0, GROUND_TILE, GROUND_TILE, x, y, GROUND_TILE, GROUND_TILE);
    }
  }
  ctx.restore();
}

function drawGroundDetails(ctx, world) {
  const water = getAssetImage(GROUND_DETAIL_ART.swampWater);
  for (const pool of world.pools) drawWaterPool(ctx, water, pool);

  // Existing pillar sprites replace the hand-drawn region markers.
  for (const [x, y] of [[480, 80], [480, 340], [1080, 100], [1080, 850], [480, 600], [1080, 600]]) {
    drawSprite(ctx, ENVIRONMENT_ART.pillar.url, null, x, y, 16, 32);
  }

  // Existing crystal sprites mark the final arena instead of canvas strokes.
  for (let i = 0; i < 12; i++) {
    const angle = i / 12 * Math.PI * 2;
    const x = 1380 + Math.cos(angle) * 113;
    const y = 500 + Math.sin(angle) * 68;
    drawSpriteCentered(ctx, ENVIRONMENT_ART.crystal.url, null, x, y, 12, 24, { alpha: 0.85 });
  }
}

/** Pre-render the static ground once; the game only blits the visible camera slice. */
export function buildGroundCanvas(world) {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const atlasImages = Object.fromEntries(
    Object.entries(TERRAIN_ART).map(([zoneId, art]) => [zoneId, getAssetImage(art.url)]),
  );
  const detailImages = [
    getAssetImage(GROUND_DETAIL_ART.swampWater),
    getAssetImage(ENVIRONMENT_ART.pillar.url),
    getAssetImage(ENVIRONMENT_ART.crystal.url),
  ];

  const paint = () => {
    canvas._paintVersion = (canvas._paintVersion ?? 0) + 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < WORLD.height; y += GROUND_TILE) {
      for (let x = 0; x < WORLD.width; x += GROUND_TILE) {
        const zone = terrainZoneAt(x + GROUND_TILE / 2, y + GROUND_TILE / 2);
        const selection = terrainTileFor(world, x, y);
        const image = atlasImages[zone.id];
        if (image?.complete && image.naturalWidth) {
          ctx.drawImage(
            image,
            selection.column * GROUND_TILE, selection.row * GROUND_TILE, GROUND_TILE, GROUND_TILE,
            x, y, GROUND_TILE, GROUND_TILE,
          );
        }
        // Loading or a missing image leaves transparency. Never substitute
        // procedurally drawn ground for a missing third-party asset.
      }
    }
    drawGroundDetails(ctx, world);
  };

  for (const image of [...Object.values(atlasImages), ...detailImages]) {
    image?.addEventListener?.("load", paint, { once: true });
  }
  paint();
  return canvas;
}

export function isBlocked(world, x, y, radius = 8) {
  if (x < radius || y < radius || x > WORLD.width - radius || y > WORLD.height - radius) return true;
  return world.obstacles.some((o) => Math.hypot(x - o.x, y - o.y) < o.r + radius);
}

export function zoneLabel(x, y) {
  return zoneAt(x, y).name;
}

export { ZONES };
