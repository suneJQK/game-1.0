import { WORLD, ZONES, zoneAt } from "./data.js";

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
    add({ kind: rng() > 0.22 ? "tree" : "rock", x, y, r: 9 + rng() * 7, color: rng() > 0.5 ? "#3e7255" : "#52715a", seed: rng() * 100 });
  }
  // U Minh Đầm: dead trees and dark stones around the pools.
  for (let i = 0; i < 30; i++) {
    const x = 515 + rng() * 530, y = 595 + rng() * 370;
    if (!canPlace(x, y, 22) || pools.some((p) => distance(x, y, p.x, p.y) < p.rx + 20)) continue;
    add({ kind: rng() > 0.35 ? "deadTree" : "rock", x, y, r: 10 + rng() * 8, color: rng() > 0.5 ? "#51445f" : "#4b5260", seed: rng() * 100 });
  }
  // Thiên Địa Phong: wind-bent pines and bright mineral crystals.
  for (let i = 0; i < 40; i++) {
    const x = 1120 + rng() * 515, y = 45 + rng() * 910;
    if (!canPlace(x, y, 24)) continue;
    add({ kind: rng() > 0.28 ? "pine" : "crystal", x, y, r: 10 + rng() * 8, color: rng() > 0.5 ? "#4d6b70" : "#66829a", seed: rng() * 100 });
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
      { id: "elder", type: "npc", name: "Thanh Vân Cổ", x: 325, y: 250 },
    ],
  };
}


function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function path(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
}

/** Pre-render the static ground once; the game only blits the visible camera slice. */
export function buildGroundCanvas(world) {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const tile = 16;
  for (let y = 0; y < WORLD.height; y += tile) {
    for (let x = 0; x < WORLD.width; x += tile) {
      const zone = zoneAt(x + tile / 2, y + tile / 2);
      const n = hash(x / tile, y / tile);
      const colors = {
        town: ["#26382e", "#293c31", "#223329", "#2b3d32"],
        valley: ["#29463a", "#2c4b3d", "#264134", "#315041"],
        swamp: ["#2d2b3d", "#302d42", "#292839", "#353046"],
        peak: ["#2d3b45", "#303f49", "#2a3741", "#354550"],
      }[zone.id];
      ctx.fillStyle = colors[Math.floor(n * colors.length)];
      ctx.fillRect(x, y, tile, tile);
      if (n > 0.72) {
        ctx.fillStyle = zone.id === "swamp" ? "#454052" : zone.id === "peak" ? "#49606a" : "#3c5b45";
        ctx.fillRect(x + Math.floor(n * 11), y + Math.floor(hash(y, x) * 12), 2, 1);
      }
      if (n < 0.08) {
        ctx.fillStyle = "#172820";
        ctx.fillRect(x + 3, y + 11, 5, 2);
      }
    }
  }

  // Worn stone paths make the open world legible and guide the player between regions.
  for (const points of PATHS) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    path(ctx, points);
    ctx.strokeStyle = "#172a25";
    ctx.lineWidth = 38;
    ctx.stroke();
    path(ctx, points);
    ctx.strokeStyle = "#4a5140";
    ctx.lineWidth = 27;
    ctx.stroke();
    path(ctx, points);
    ctx.strokeStyle = "#5c5d46";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 13]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Town plaza and furnace dais.
  ctx.fillStyle = "#3d493b";
  ctx.beginPath();
  ctx.ellipse(250, 245, 105, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#6b6b4e";
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2;
    ctx.fillStyle = i % 2 ? "#59604a" : "#4b5542";
    ctx.fillRect(250 + Math.cos(a) * 78 - 5, 245 + Math.sin(a) * 43 - 2, 10, 4);
  }
  ctx.fillStyle = "#4a4b3e";
  ctx.fillRect(218, 157, 64, 36);
  ctx.fillStyle = "#747056";
  ctx.fillRect(222, 157, 56, 4);

  // Swamp water and luminous edges.
  for (const p of world.pools) {
    ctx.fillStyle = "#1c2530";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#514b68";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = "#344d55";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(p.x - 5, p.y - 3, p.rx * 0.65, p.ry * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // The final arena is a visible circle of runes, not an invisible wall.
  ctx.strokeStyle = "#4f7a88";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(1380, 500, 125, 76, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#35515f";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(1380, 500, 101, 59, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const x = 1380 + Math.cos(a) * 113, y = 500 + Math.sin(a) * 68;
    ctx.fillStyle = i % 2 ? "#6fa6ad" : "#4e7c88";
    ctx.fillRect(x - 2, y - 5, 4, 10);
    ctx.fillRect(x - 5, y - 2, 10, 4);
  }

  // Region boundary markers: quiet, broken stone rather than hard walls.
  ctx.fillStyle = "#60705a";
  for (const [x, y] of [[480, 80], [480, 340], [1080, 100], [1080, 850], [480, 600], [1080, 600]]) {
    ctx.fillRect(x - 3, y - 13, 6, 26);
    ctx.fillRect(x - 8, y - 15, 16, 4);
  }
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
