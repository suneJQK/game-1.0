import { createStoryState } from "./story.js";

export const MAX_LEVEL = 200;
export const WORLD = { width: 1680, height: 1000 };
export const SAVE_KEY = "tu-tien-chan-kinh-200-v1";

export const ZONES = [
  {
    id: "town", name: "Thanh Vân Sơn Môn", short: "Thanh Vân", x: 0, y: 0, w: 480, h: 400,
    center: { x: 250, y: 220 }, recommended: 1, color: "#263b32", ground: "#203029", accent: "#d8b56a",
    description: "Nơi ẩn cư của các đệ tử, luyện đan lô và điểm hồi sinh.",
  },
  {
    id: "valley", name: "Linh Khí Cốc", short: "Linh Khí", x: 480, y: 0, w: 600, h: 560,
    center: { x: 780, y: 280 }, recommended: 3, color: "#29483a", ground: "#243b30", accent: "#72d6a0",
    description: "Thảo dược tươi tốt, linh thú lang thang và Hỏa Diễm Tế Xà.",
  },
  {
    id: "swamp", name: "U Minh Đầm", short: "U Minh", x: 480, y: 560, w: 600, h: 440,
    center: { x: 780, y: 780 }, recommended: 18, color: "#302c42", ground: "#29283a", accent: "#b28cff",
    description: "Vùng đầm lầy tà khí, độc tố và U Minh Cổ Quái.",
  },
  {
    id: "peak", name: "Thiên Địa Phong", short: "Thiên Địa", x: 1080, y: 0, w: 600, h: 1000,
    center: { x: 1380, y: 500 }, recommended: 45, color: "#303b46", ground: "#293640", accent: "#79d9ff",
    description: "Đỉnh núi linh khí hội tụ, nơi Thiên Địa Tôn Giả trấn giữ.",
  },
];

export const CLASSES = {
  sword: {
    id: "sword", name: "Kiếm Tu", seal: "劍", color: "#68d8ff", soft: "#b8f1ff",
    title: "Kiếm khí xuyên mây", description: "Lấy kiếm làm đạo, tấn công linh hoạt và gây sát thương diện rộng.",
    base: { maxHp: 130, maxMp: 90, attack: 20, defense: 9, crit: 0.1, speed: 155 },
    growth: { maxHp: 12, maxMp: 5, attack: 3.2, defense: 1.1 },
    skills: [
      { id: "sword-fly", name: "Phi Kiếm", key: "Q", unlock: 1, mp: 12, cooldown: 4, power: 1.65, type: "projectile", description: "Phóng một thanh kiếm linh khí xuyên qua mục tiêu." },
      { id: "sword-rain", name: "Kiếm Vũ", key: "E", unlock: 3, mp: 25, cooldown: 8, power: 1.25, radius: 105, type: "aoe", description: "Gọi mưa kiếm quanh người, gây sát thương liên hoàn." },
      { id: "sword-storm", name: "Thiên Ngoại Lưu Tinh", key: "R", unlock: 6, mp: 35, cooldown: 12, power: 2.8, radius: 70, type: "dash", description: "Lướt về phía mục tiêu rồi tung chiêu kiếm quyết định." },
    ],
  },
  shadow: {
    id: "shadow", name: "Tà Tu", seal: "魔", color: "#c28cff", soft: "#ead4ff",
    title: "Huyết niệm bất diệt", description: "Khai thác tà khí để gây chí mạng và hút máu đối thủ.",
    base: { maxHp: 110, maxMp: 100, attack: 24, defense: 6, crit: 0.16, speed: 160 },
    growth: { maxHp: 10, maxMp: 6, attack: 4, defense: 0.8 },
    skills: [
      { id: "shadow-bolt", name: "Hắc Ảnh", key: "Q", unlock: 1, mp: 10, cooldown: 3, power: 1.55, type: "projectile", description: "Phóng một luồng hắc ảnh có tỷ lệ chí mạng cao." },
      { id: "shadow-flame", name: "U Minh Hỏa", key: "E", unlock: 3, mp: 24, cooldown: 8, power: 1.35, radius: 95, type: "aoe", description: "Triệu hồi ngọn lửa bóng tối thiêu đốt kẻ địch." },
      { id: "shadow-drain", name: "Huyết Tu", key: "R", unlock: 6, mp: 30, cooldown: 12, power: 2.1, radius: 115, type: "drain", description: "Hút sinh lực kẻ địch xung quanh để hồi máu cho bản thân." },
    ],
  },
  body: {
    id: "body", name: "Thể Tu", seal: "體", color: "#e6b76a", soft: "#ffe0a3",
    title: "Thân như kim cương", description: "Luyện thể chất kiên cường, chịu đòn và phá vỡ phòng tuyến.",
    base: { maxHp: 170, maxMp: 60, attack: 17, defense: 16, crit: 0.05, speed: 140 },
    growth: { maxHp: 18, maxMp: 3, attack: 2.8, defense: 1.8 },
    skills: [
      { id: "body-quake", name: "Địa Chấn", key: "Q", unlock: 1, mp: 12, cooldown: 4, power: 1.5, radius: 85, type: "aoe", description: "Dậm chân tạo chấn động, làm choáng kẻ địch gần." },
      { id: "body-shield", name: "Kim Cang", key: "E", unlock: 3, mp: 25, cooldown: 10, power: 0, type: "shield", description: "Tạo lá chắn hấp thụ sát thương trong 6 giây." },
      { id: "body-mountain", name: "Sơn Hải", key: "R", unlock: 6, mp: 35, cooldown: 14, power: 2.6, radius: 130, type: "aoe", description: "Gọi sơn hải ập xuống, gây sát thương diện rộng." },
    ],
  },
  alchemist: {
    id: "alchemist", name: "Đan Đạo", seal: "丹", color: "#75e6a0", soft: "#c8ffda",
    title: "Một nồi linh đan", description: "Kết hợp thảo dược, hồi phục sinh lực và cường hóa đồng đội.",
    base: { maxHp: 120, maxMp: 120, attack: 15, defense: 8, crit: 0.08, speed: 150 },
    growth: { maxHp: 11, maxMp: 7, attack: 2.4, defense: 1.2 },
    skills: [
      { id: "alchemist-heal", name: "Hồi Xuân", key: "Q", unlock: 1, mp: 15, cooldown: 5, power: 0.38, type: "heal", description: "Dùng linh khí hồi phục 38% máu tối đa." },
      { id: "alchemist-poison", name: "Độc Tố", key: "E", unlock: 3, mp: 20, cooldown: 7, power: 1.2, radius: 100, type: "aoe", description: "Rải độc tố làm suy yếu kẻ địch trong vùng." },
      { id: "alchemist-surge", name: "Linh Đan", key: "R", unlock: 6, mp: 30, cooldown: 15, power: 0.35, type: "buff", description: "Luyện một viên linh đan tạm thời tăng tấn công." },
    ],
  },
};

export const QUALITIES = [
  { id: "common", name: "Phàm", color: "#a7b0b8", mult: 1, weight: 50 },
  { id: "spirit", name: "Linh", color: "#72d6a0", mult: 1.35, weight: 25 },
  { id: "mystic", name: "Uyên", color: "#68bfff", mult: 1.8, weight: 13 },
  { id: "primordial", name: "Huyền", color: "#c58cff", mult: 2.5, weight: 9 },
  { id: "heaven", name: "Thiên", color: "#ffd36a", mult: 3.5, weight: 3 },
];

export const ITEM_BASES = {
  weapon: {
    label: "Vũ khí", icon: "sword", names: ["Thanh Vân Trường Kiếm", "Phiêu Phong Kiếm", "Linh Khí Đoạn", "U Minh Huyền Kiếm", "Thiên Địa Chi Kiếm"],
    primary: "attack", secondary: "crit",
  },
  armor: {
    label: "Giáp", icon: "shield", names: ["Luyện Khí Bào", "Linh Khí Giáp", "U Minh Y", "Thạch Cốt Giáp", "Thiên Địa Hộ Thân"],
    primary: "defense", secondary: "maxHp",
  },
  talisman: {
    label: "Phù", icon: "talisman", names: ["Bình An Phù", "Tụ Linh Phù", "Huyết Ấn Phù", "Kim Cang Phù", "Thiên Địa Ấn"],
    primary: "maxMp", secondary: "crit",
  },
  ring: {
    label: "Nhẫn", icon: "ring", names: ["Tụ Bảo Nhẫn", "Linh Khí Nhẫn", "U Minh Nhẫn", "Huyền Thiết Nhẫn", "Thiên Địa Nhẫn"],
    primary: "attack", secondary: "maxHp",
  },
};

export const INGREDIENTS = {
  ling_thao: { name: "Linh Thảo", color: "#75e6a0", description: "Thảo dược hấp thụ linh khí, dùng để luyện đan hồi phục." },
  tu_linh_qua: { name: "Tụ Linh Quả", color: "#68d8ff", description: "Quả chứa linh khí đậm đặc, nguyên liệu của Tụ Linh Đan." },
  u_minh_hoa: { name: "U Minh Hỏa", color: "#c28cff", description: "Ngọn lửa bóng tối ngưng tụ, dùng cho đan dược tà thuật." },
  thach_tinh: { name: "Thạch Tinh", color: "#e6b76a", description: "Tinh thể cứng như kim cương, giúp thân thể cứng cáp." },
  thien_dia_hoa: { name: "Thiên Địa Hoa", color: "#ffd36a", description: "Hoa hiếm nở ở đỉnh núi, nguyên liệu của Đại Hoàn Đan." },
};

export const PILLS = {
  heal: { name: "Hồi Sinh Đan", color: "#75e6a0", icon: "pill", description: "Hồi phục 40% máu tối đa.", key: "1" },
  mana: { name: "Tụ Linh Đan", color: "#68d8ff", icon: "pill", description: "Hồi phục 50% linh lực tối đa.", key: "2" },
  defense: { name: "Hộ Mệnh Đan", color: "#e6b76a", icon: "pill", description: "Tăng phòng ngự 50% trong 20 giây.", key: "3" },
  attack: { name: "Bạo Tuệ Đan", color: "#c28cff", icon: "pill", description: "Tăng tấn công 35% trong 20 giây.", key: "4" },
  great: { name: "Đại Hoàn Đan", color: "#ffd36a", icon: "pill", description: "Hồi phục toàn bộ máu và linh lực.", key: "" },
};

export const RECIPES = [
  { id: "heal", name: "Hồi Sinh Đan", pill: "heal", unlock: 1, ingredients: { ling_thao: 1, tu_linh_qua: 1 }, description: "Viên đan căn bản, cứu mạng trong cơn nguy cấp." },
  { id: "mana", name: "Tụ Linh Đan", pill: "mana", unlock: 2, ingredients: { ling_thao: 1, tu_linh_qua: 2 }, description: "Thu nạp linh khí, hồi phục linh lực nhanh chóng." },
  { id: "defense", name: "Hộ Mệnh Đan", pill: "defense", unlock: 5, ingredients: { ling_thao: 2, thach_tinh: 1 }, description: "Luyện thể chất tạm thời, thích hợp khi đối đầu boss." },
  { id: "attack", name: "Bạo Tuệ Đan", pill: "attack", unlock: 8, ingredients: { u_minh_hoa: 1, tu_linh_qua: 2 }, description: "Kích hoạt tuệ căn, tăng sát thương trong trận chiến." },
  { id: "great", name: "Đại Hoàn Đan", pill: "great", unlock: 15, ingredients: { ling_thao: 2, thien_dia_hoa: 1, thach_tinh: 1 }, description: "Đan dược thượng phẩm, hồi phục toàn diện." },
];

export const ENEMY_TYPES = {
  wolf: { name: "Linh Khí Lang", kind: "wolf", zone: "valley", level: 2, hp: 42, damage: 7, speed: 55, xp: 18, radius: 13 },
  shadow: { name: "U Minh Quỷ Ảnh", kind: "shadow", zone: "swamp", level: 16, hp: 70, damage: 11, speed: 43, xp: 42, radius: 14, ranged: true },
  golem: { name: "Thạch Cốt Giáp", kind: "golem", zone: "peak", level: 38, hp: 125, damage: 16, speed: 32, xp: 75, radius: 17 },
  fireSerpent: { name: "Hỏa Diễm Tế Xà", kind: "fireSerpent", zone: "valley", level: 8, hp: 650, damage: 15, speed: 38, xp: 240, radius: 25, boss: true },
  shadowBoss: { name: "U Minh Cổ Quái", kind: "shadowBoss", zone: "swamp", level: 28, hp: 1250, damage: 23, speed: 35, xp: 650, radius: 29, boss: true },
  heavenBoss: { name: "Thiên Địa Tôn Giả", kind: "heavenBoss", zone: "peak", level: 65, hp: 2600, damage: 32, speed: 42, xp: 1600, radius: 32, boss: true },
};

export const QUESTS = [
  { id: "first-blood", name: "Khởi đầu đạo lộ", description: "Đánh bại 5 linh thú", target: 5, reward: { gold: 80, ingredients: { ling_thao: 2 } } },
  { id: "valley-boss", name: "Linh Khí Cốc chi chủ", description: "Đánh bại Hỏa Diễm Tế Xà", target: 1, reward: { gold: 150, itemLevel: 5, itemQuality: "mystic" } },
  { id: "herbalist", name: "Đan đạo chi cơ", description: "Thu hái 3 Linh Thảo", target: 3, reward: { gold: 100, pills: { heal: 2 } } },
  { id: "level-10", name: "Trúc Cơ chi tiền", description: "Đạt cấp độ 10", target: 10, reward: { gold: 250, pills: { mana: 3 } } },
  { id: "level-50", name: "Nguyên Anh chi lộ", description: "Đạt cấp độ 50", target: 50, reward: { gold: 1000, itemLevel: 50, itemQuality: "primordial" } },
  { id: "level-200", name: "Chân Kinh chi đỉnh", description: "Đạt cấp độ tối đa 200", target: 200, reward: { gold: 10000, pills: { great: 3 } } },
];

export const CULTIVATION_STAGES = [
  [1, "Luyện Khí"], [10, "Trúc Cơ"], [25, "Kết Đan"], [50, "Nguyên Anh"],
  [80, "Hóa Thần"], [110, "Đại Thừa"], [140, "Độ Kiếp"], [170, "Cửu Châu"],
  [190, "Thiên Địa"], [200, "Vô Thượng"],
];

export function cultivationFor(level) {
  let stage = CULTIVATION_STAGES[0][1];
  for (const [at, name] of CULTIVATION_STAGES) if (level >= at) stage = name;
  return stage;
}

export function xpForLevel(level) {
  return Math.floor(55 * Math.pow(Math.max(1, level), 1.35) + level * 25);
}

export const SKILL_MAX_RANK = 5;

export function getSkillRank(player, skill) {
  const rank = Math.floor(Number(player?.skillRanks?.[skill.id]) || 1);
  return Math.max(1, Math.min(SKILL_MAX_RANK, rank));
}

/** Rank I–V improves power, cooldown and MP cost without changing skill identity. */
export function getSkillStats(player, skill) {
  const rank = getSkillRank(player, skill);
  const step = rank - 1;
  return {
    ...skill,
    rank,
    power: Math.round(skill.power * (1 + step * 0.15) * 100) / 100,
    cooldown: Math.max(1, Math.round(skill.cooldown * (1 - step * 0.05) * 10) / 10),
    mp: Math.max(1, Math.round(skill.mp * (1 - step * 0.03))),
  };
}

export function skillUpgradeCost(rank) {
  return Math.max(1, Math.min(SKILL_MAX_RANK - 1, rank));
}

export function qualityById(id) {
  return QUALITIES.find((q) => q.id === id) ?? QUALITIES[0];
}

export function makeItem(level = 1, qualityId = "common", slot = null, rng = Math.random) {
  const safeLevel = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  const quality = qualityById(qualityId);
  const slots = Object.keys(ITEM_BASES);
  const chosenSlot = slot ?? slots[Math.floor(rng() * slots.length)];
  const base = ITEM_BASES[chosenSlot];
  const nameIndex = Math.min(base.names.length - 1, Math.floor((safeLevel - 1) / 40));
  const variance = 0.88 + rng() * 0.24;
  const stats = {};
  const primaryValue = chosenSlot === "weapon"
    ? (5 + safeLevel * 1.8)
    : chosenSlot === "armor"
      ? (3 + safeLevel * 1.25)
      : chosenSlot === "talisman"
        ? (10 + safeLevel * 3)
        : (3 + safeLevel * 1.1);
  stats[base.primary] = Math.max(1, Math.round(primaryValue * quality.mult * variance));
  if (base.secondary === "maxHp") stats.maxHp = Math.round((12 + safeLevel * 7) * quality.mult * variance);
  if (base.secondary === "maxMp") stats.maxMp = Math.round((8 + safeLevel * 2.5) * quality.mult * variance);
  if (base.secondary === "crit") stats.crit = Math.min(0.35, Number(((0.01 + safeLevel * 0.0005) * quality.mult * variance).toFixed(3)));
  if (chosenSlot === "ring") stats.defense = Math.max(1, Math.round((2 + safeLevel * 0.7) * quality.mult));
  return {
    id: `item-${Date.now().toString(36)}-${Math.floor(rng() * 0xfffffff).toString(36)}`,
    name: `${quality.name} ${base.names[nameIndex]}`,
    level: safeLevel,
    quality: quality.id,
    slot: chosenSlot,
    stats,
    value: Math.round((12 + safeLevel * 5) * quality.mult),
  };
}

export function itemScore(item) {
  if (!item) return 0;
  const s = item.stats;
  return Math.round((s.attack ?? 0) * 2 + (s.defense ?? 0) * 2 + (s.maxHp ?? 0) * 0.3 + (s.maxMp ?? 0) * 0.25 + (s.crit ?? 0) * 100);
}

export function createPlayer(classId = "sword") {
  const weapon = makeItem(1, "spirit", "weapon", () => 0.42);
  weapon.id = "starter-weapon";
  weapon.name = "Linh Thanh Vân Trường Kiếm";
  const armor = makeItem(1, "common", "armor", () => 0.38);
  armor.id = "starter-armor";
  armor.name = "Phàm Luyện Khí Bào";
  const talisman = makeItem(1, "common", "talisman", () => 0.62);
  talisman.id = "starter-talisman";
  return {
    classId,
    name: "Đệ tử Thanh Vân",
    level: 1,
    xp: 0,
    skillPoints: 1,
    skillRanks: {},
    story: createStoryState(),
    codex: ["town"],
    gold: 120,
    spiritStones: 0,
    hp: 130,
    mp: 90,
    equipment: { weapon, armor, talisman, ring: null },
    inventory: [],
    ingredients: { ling_thao: 1, tu_linh_qua: 1, u_minh_hoa: 0, thach_tinh: 0, thien_dia_hoa: 0 },
    pills: { heal: 1, mana: 0, defense: 0, attack: 0, great: 0 },
    x: 250,
    y: 285,
    discovered: ["town"],
    kills: 0,
    bossKills: 0,
    herbs: 0,
    questsCompleted: [],
    playTime: 0,
  };
}

export function getStats(player) {
  const cls = CLASSES[player.classId] ?? CLASSES.sword;
  const level = Math.max(1, Math.min(MAX_LEVEL, player.level));
  const stats = {
    maxHp: Math.round(cls.base.maxHp + cls.growth.maxHp * (level - 1)),
    maxMp: Math.round(cls.base.maxMp + cls.growth.maxMp * (level - 1)),
    attack: Math.round((cls.base.attack + cls.growth.attack * (level - 1)) * 10) / 10,
    defense: Math.round((cls.base.defense + cls.growth.defense * (level - 1)) * 10) / 10,
    crit: cls.base.crit,
    speed: cls.base.speed,
  };
  for (const item of Object.values(player.equipment ?? {})) {
    if (!item?.stats) continue;
    for (const key of ["maxHp", "maxMp", "attack", "defense"]) stats[key] += item.stats[key] ?? 0;
    stats.crit += item.stats.crit ?? 0;
  }
  stats.maxHp = Math.round(stats.maxHp);
  stats.maxMp = Math.round(stats.maxMp);
  stats.crit = Math.min(0.6, stats.crit);
  return stats;
}

export function zoneAt(x, y) {
  return ZONES.find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) ?? ZONES[0];
}

export function formatNumber(value) {
  return new Intl.NumberFormat("vi-VN").format(Math.max(0, Math.round(value ?? 0)));
}

export function rollQuality(level, rng = Math.random, boss = false) {
  const roll = rng() * 100;
  const bonus = boss ? 12 : 0;
  if (roll < 1.2 + bonus * 0.15 + level * 0.002) return "heaven";
  if (roll < 7 + bonus * 0.35 + level * 0.01) return "primordial";
  if (roll < 19 + bonus * 0.6 + level * 0.015) return "mystic";
  if (roll < 43 + bonus) return "spirit";
  return "common";
}
