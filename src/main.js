import "./style.css";
import {
  CLASSES, QUALITIES, ITEM_BASES, INGREDIENTS, PILLS, RECIPES, QUESTS, ZONES, WORLD,
  MAX_LEVEL, cultivationFor, xpForLevel, qualityById, itemScore, formatNumber,
} from "./data.js";
import { Game } from "./game.js";
import { classPortraitUrl, itemArtUrl, pillArtUrl, preloadAssets } from "./assets.js";

const $ = (selector) => document.querySelector(selector);
const canvas = $("#game-canvas");
const startScreen = $("#start-screen");
const hud = $("#hud");
const modalRoot = $("#modal-root");
const toastRoot = $("#toast-root");

const ICON_PATHS = {
  sword: '<path d="m14.5 3 6 .5-.5 6L9 20l-4-4L16 5.5"/><path d="m5 15 4 4M3 21l4-4M14 6l4 4"/>',
  shield: '<path d="M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3Z"/><path d="M12 7v9M8 11h8"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9c-.7 1.3.2 3 1.8 3h10.4c1.6 0 2.5-1.7 1.8-3l-5-9V3"/><path d="M7 15h10M9 18h.01M15 17h.01"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
  bag: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V5a3 3 0 0 1 6 0v3M8 13h8"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4V4ZM20 4h-4a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h4V4Z"/>',
  save: '<path d="M5 3h12l3 3v15H4V3h1Z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8"/>',
  skull: '<path d="M5 15a8 8 0 1 1 14 0v4h-4v3h-6v-3H5v-4Z"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M10 17h4"/>',
  heart: '<path d="M20.8 5.8a5.5 5.5 0 0 0-7.8 0L12 6.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z"/>',
  spark: '<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2Z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 8.5c-.7-.7-1.7-1-3-1-1.7 0-3 .8-3 2s1.3 2 3 2 3 .8 3 2-1.3 2-3 2c-1.3 0-2.3-.3-3-1M12 5v14"/>',
  gem: '<path d="m3 9 4-5h10l4 5-9 12L3 9Z"/><path d="m3 9h18M7 4l5 17 5-17"/>',
  herb: '<path d="M12 21V9M12 14c-5 0-7-2-7-6 5 0 7 2 7 6ZM12 11c0-5 2-7 7-7 0 5-2 7-7 7Z"/>',
  ring: '<circle cx="12" cy="14" r="6"/><path d="m8 7 2-4h4l2 4-4 3-4-3Z"/>',
  talisman: '<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h4M12 3v18"/>',
  play: '<path d="m8 4 12 8-12 8V4Z"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  crosshair: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  home: '<path d="m3 11 9-8 9 8M5 10v11h14V10M9 21v-7h6v7"/>',
};

function icon(name, className = "") {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] ?? ICON_PATHS.spark}</svg>`;
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function readSave() {
  try {
    const raw = localStorage.getItem("tu-tien-chan-kinh-200-v1");
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data?.player || !CLASSES[data.player.classId]) return null;
    return data;
  } catch { return null; }
}

let selectedClass = "sword";
let currentModal = null;
let selectedItemId = null;
let lastUiUpdate = 0;
let levelBannerTimer = null;
const game = new Game(canvas, handleGameEvent);
preloadAssets();

function pixelIcon(source, className = "", alt = "") {
  return source ? `<img class="pixel-icon ${className}" src="${esc(source)}" alt="${esc(alt)}" draggable="false"/>` : "";
}

function itemIcon(item, className = "") {
  const source = itemArtUrl(item);
  return source ? pixelIcon(source, `item-pixel ${className}`, item?.name ?? "Vật phẩm") : icon(ITEM_BASES[item?.slot]?.icon ?? "spark");
}

function pillIcon(id, className = "") {
  const source = pillArtUrl(id);
  return source ? pixelIcon(source, `pill-pixel ${className}`, PILLS[id]?.name ?? "Đan dược") : icon("flask");
}

function handleGameEvent(type, payload) {
  if (type === "toast") showToast(payload.message, payload.type);
  if (type === "refresh" && game.mode === "playing" && performance.now() - lastUiUpdate > 90) updateHUD();
  if (type === "death") updateHUD();
  if (type === "open-modal") openModal(payload.modal);
  if (type === "menu") showStart();
  if (type === "levelup") showLevelBanner(payload.level, payload.stage);
  if (type === "saved") updateSaveIndicator();
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  const iconName = type === "error" || type === "warning" ? "skull" : type === "loot" || type === "quest" ? "gem" : type === "level" || type === "boss" ? "spark" : type === "success" ? "check" : "spark";
  toast.innerHTML = `<span class="toast-icon">${icon(iconName)}</span><span>${esc(message)}</span>`;
  toastRoot.appendChild(toast);
  while (toastRoot.children.length > 5) toastRoot.firstElementChild.remove();
  requestAnimationFrame(() => toast.classList.add("visible"));
  setTimeout(() => { toast.classList.remove("visible"); setTimeout(() => toast.remove(), 250); }, 3600);
}

function showLevelBanner(level, stage) {
  const banner = $("#level-banner");
  if (!banner) return;
  banner.innerHTML = `<span class="banner-kicker">ĐỘT PHÁ CẢNH GIỚI</span><strong>CẤP ${level}</strong><span>${esc(stage)}</span>`;
  banner.classList.add("show");
  clearTimeout(levelBannerTimer);
  levelBannerTimer = setTimeout(() => banner.classList.remove("show"), 2800);
}

function renderStart() {
  const save = readSave();
  const cls = CLASSES[selectedClass];
  startScreen.innerHTML = `
    <div class="start-shade"></div>
    <header class="start-header">
      <div class="brand-lockup"><span class="brand-seal">仙</span><span><b>TU TIÊN</b><small>CHÂN KINH 200</small></span></div>
      <span class="edition-label">PIXELFX EDITION <i></i> V1.0</span>
    </header>
    <main class="start-layout">
      <section class="start-hero">
        <div class="eyebrow"><span></span> OPEN WORLD CULTIVATION RPG</div>
        <h1>TU <em>TIÊN</em></h1>
        <div class="hero-subtitle"><span></span><h2>CHÂN KINH <b>200</b></span></div>
        <p class="hero-description">Bước khỏi sơn môn, chinh phục linh mạch.<br/>Luyện cấp, đánh boss và tìm kiếm chân lý tối thượng.</p>
        <div class="hero-features">
          <span>${icon("map")} Thế giới mở</span><span>${icon("skull")} Boss vùng</span><span>${icon("flask")} Luyện đan</span><span>${icon("gem")} Trang bị 200 cấp</span>
        </div>
        <div class="start-actions">
          ${save ? `<button class="button primary large" id="continue-button">${icon("play")}<span>Tiếp tục tu luyện<small>Cấp ${save.player.level} · ${esc(CLASSES[save.player.classId].name)}</small></span>${icon("arrow")}</button><button class="button ghost" id="start-button">Tạo nhân vật mới</button>` : `<button class="button primary large" id="start-button">${icon("play")}<span>Bắt đầu tu luyện<small>Chọn đạo của bạn ở bên phải</small></span>${icon("arrow")}</button>`}
        </div>
        <div class="start-controls"><span><kbd>WASD</kbd> Di chuyển</span><span><kbd>SPACE</kbd> Tấn công</span><span><kbd>F</kbd> Tương tác</span></div>
      </section>
      <section class="class-select-panel">
        <div class="panel-heading"><span class="step-number">01</span><div><h3>CHỌN ĐẠO</h3><p>Mỗi con đường đều dẫn đến chân lý.</p></div></div>
        <div class="class-grid">
          ${Object.values(CLASSES).map((item) => `
            <button class="class-card ${item.id === selectedClass ? "selected" : ""}" data-class="${item.id}" style="--class-color:${item.color}">
              <span class="class-portrait">${pixelIcon(classPortraitUrl(item.id), "class-sprite", item.name)}</span><span class="class-card-copy"><strong>${item.name}</strong><small>${item.title}</small></span><span class="class-check">${item.id === selectedClass ? icon("check") : ""}</span>
            </button>`).join("")}
        </div>
        <div class="class-detail" style="--class-color:${cls.color}">
          <div class="class-detail-top"><span class="detail-portrait">${pixelIcon(classPortraitUrl(cls.id), "detail-sprite", cls.name)}</span><div><span class="detail-kicker">ĐẠO CỦA BẠN</span><h3>${cls.name}</h3><p>${cls.description}</p></div></div>
          <div class="class-stats">
            <span> SINH LỰC <b>${cls.base.maxHp}</b></span><span> TẤN CÔNG <b>${cls.base.attack}</b></span><span> PHÒNG NGỰ <b>${cls.base.defense}</b></span><span> CHÍ MẠNG <b>${Math.round(cls.base.crit * 100)}%</b></span>
          </div>
          <div class="class-skills-preview">${cls.skills.map((skill) => `<span><kbd>${skill.key}</kbd>${skill.name}<small>Lv.${skill.unlock}</small></span>`).join("")}</div>
        </div>
      </section>
    </main>
    <footer class="start-footer"><span>Một hành trình tu tiên trong thế giới pixel.</span><span class="asset-credits"><a href="https://github.com/JaiGod/rpg-pixel-pack" target="_blank" rel="noreferrer">RPG Pixel Pack</a> · <a href="https://github.com/psy88620/game-assets" target="_blank" rel="noreferrer">Game Assets</a> · <a href="https://github.com/spriteai-org/free-cc0-pixel-game-kits" target="_blank" rel="noreferrer">SpriteAI CC0</a> · <a href="https://github.com/patch-gg/pixelfx/tree/main" target="_blank" rel="noreferrer">pixelfx</a></span></footer>`;
  startScreen.querySelectorAll("[data-class]").forEach((button) => button.addEventListener("click", () => { selectedClass = button.dataset.class; renderStart(); }));
  $("#start-button")?.addEventListener("click", startNewGame);
  $("#continue-button")?.addEventListener("click", continueGame);
}

function startNewGame() {
  closeModal();
  game.start(selectedClass);
  game.save();
  showGameUI();
  showToast(`Đạo ${CLASSES[selectedClass].name} đã được khai mở. Chúc bạn tu luyện thuận lợi!`, "success");
}

function continueGame() {
  const save = readSave();
  if (!save) return startNewGame();
  closeModal();
  game.start(save.player.classId, save.player);
  showGameUI();
  showToast(`Chào mừng trở lại, cấp ${save.player.level} ${CLASSES[save.player.classId].name}.`, "success");
}

function showStart() {
  closeModal();
  hud.classList.add("hidden");
  startScreen.classList.remove("hidden");
  document.body.classList.remove("playing");
  renderStart();
}

function showGameUI() {
  startScreen.classList.add("hidden");
  hud.classList.remove("hidden");
  document.body.classList.add("playing");
  renderHUD();
  updateHUD();
}

function renderHUD() {
  hud.innerHTML = `
    <div class="hud-top">
      <section class="player-hud glass-panel">
        <div class="level-orb"><span id="hud-level">1</span><small>CẤP</small></div>
        <div class="player-vitals">
          <div class="hud-name-row"><strong id="hud-name">Đệ tử Thanh Vân</strong><span id="hud-class">Kiếm Tu</span></div>
          <div class="vital-bar hp-bar"><div id="hud-hp-fill"></div><span id="hud-hp-text"></span></div>
          <div class="vital-bar mp-bar"><div id="hud-mp-fill"></div><span id="hud-mp-text"></span></div>
          <div class="xp-line"><span id="hud-stage">Luyện Khí</span><div><i id="hud-xp-fill"></i></div><b id="hud-xp-text"></b></div>
        </div>
      </section>
      <div class="zone-hud"><span>KHU VỰC</span><strong id="hud-zone">Thanh Vân Sơn Môn</strong><small id="hud-coords"></small></div>
      <div class="top-actions">
        <div class="currency"><span class="currency-gold">${icon("coin")}<b id="hud-gold">0</b></span><span class="currency-gem">${icon("gem")}<b id="hud-stones">0</b></span></div>
        <button class="hud-button" data-action="inventory" title="Trang bị (I)">${icon("bag")}<span>Trang bị</span></button>
        <button class="hud-button" data-action="skills" title="Kỹ năng (K)">${icon("spark")}<span>Kỹ năng</span></button>
        <button class="hud-button" data-action="recipes" title="Đan phương (C)">${icon("flask")}<span>Đan phương</span></button>
        <button class="hud-button" data-action="map" title="Bản đồ (M)">${icon("map")}<span>Bản đồ</span></button>
        <button class="hud-button icon-only" data-action="save" title="Lưu game">${icon("save")}</button>
      </div>
    </div>
    <div id="boss-hud" class="boss-hud hidden"><div class="boss-heading"><span>◆ BOSS VÙNG ◆</span><strong id="boss-name"></strong><b id="boss-level"></b></div><div class="boss-bar"><i id="boss-fill"></i></div></div>
    <aside class="quest-hud glass-panel"><div class="quest-heading"><span>${icon("book")} ĐẠO LỘ</span><b id="quest-count"></b></div><div id="quest-list"></div></aside>
    <div id="interaction-prompt" class="interaction-prompt hidden"><kbd>F</kbd><span></span></div>
    <div class="controls-hint"><span><kbd>WASD</kbd> Di chuyển</span><span><kbd>SPACE</kbd> / chuột trái Tấn công</span><span><kbd>I</kbd> Trang bị</span><span><kbd>ESC</kbd> Tạm dừng</span></div>
    <div class="skill-dock" id="skill-dock"></div>
    <div class="minimap-panel glass-panel"><div class="minimap-heading"><span>BẢN ĐỒ LINH MẠCH</span><button data-action="map">M</button></div><canvas id="minimap" width="180" height="120"></canvas><div class="minimap-legend"><span><i class="legend-player"></i>Bạn</span><span><i class="legend-boss"></i>Boss</span></div></div>
    <div id="level-banner" class="level-banner"></div>
    <div id="death-overlay" class="death-overlay hidden"><div class="death-card"><span class="death-seal">毀</span><div class="eyebrow">ĐẠO TÂM TAN VỠ</div><h2>NGÃ XUỐNG TRONG LINH MẠCH</h2><p>Đừng từ bỏ. Thanh Vân Sơn Môn sẽ tiếp nhận bạn trở lại.</p><button class="button primary" data-action="respawn">${icon("home")} Hồi sinh tại sơn môn</button><button class="button ghost" data-action="menu">Về màn hình chính</button></div></div>`;
  hud.querySelector("#skill-dock").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.basic !== undefined) game.basicAttack();
    if (button.dataset.skill !== undefined) game.useSkill(Number(button.dataset.skill));
    if (button.dataset.pill) game.usePill(button.dataset.pill);
  });
}

function updateHUD() {
  if (game.mode !== "playing" || !game.player) return;
  lastUiUpdate = performance.now();
  const p = game.player, stats = game.stats, cls = CLASSES[p.classId];
  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  const width = (id, value) => { const el = document.getElementById(id); if (el) el.style.width = `${Math.max(0, Math.min(100, value))}%`; };
  set("hud-level", p.level); set("hud-name", p.name); set("hud-class", cls.name);
  width("hud-hp-fill", p.hp / stats.maxHp * 100); width("hud-mp-fill", p.mp / stats.maxMp * 100);
  set("hud-hp-text", `${formatNumber(p.hp)} / ${formatNumber(stats.maxHp)}`); set("hud-mp-text", `${formatNumber(p.mp)} / ${formatNumber(stats.maxMp)}`);
  set("hud-stage", cultivationFor(p.level));
  const needed = xpForLevel(p.level);
  width("hud-xp-fill", p.level >= MAX_LEVEL ? 100 : p.xp / needed * 100);
  set("hud-xp-text", p.level >= MAX_LEVEL ? "TỐI ĐA" : `${formatNumber(p.xp)} / ${formatNumber(needed)} XP`);
  const zone = ZONES.find((z) => z.id === game.currentZone) ?? ZONES[0];
  set("hud-zone", zone.name); set("hud-coords", `${Math.round(p.x)} , ${Math.round(p.y)}`);
  set("hud-gold", formatNumber(p.gold)); set("hud-stones", formatNumber(p.spiritStones));
  const boss = game.getNearbyBoss();
  const bossHud = document.getElementById("boss-hud");
  if (bossHud) {
    bossHud.classList.toggle("hidden", !boss);
    if (boss) { set("boss-name", boss.name); set("boss-level", `LV.${boss.level}`); width("boss-fill", boss.hp / boss.maxHp * 100); }
  }
  const remaining = QUESTS.filter((q) => !p.questsCompleted.includes(q.id));
  set("quest-count", `${p.questsCompleted.length}/${QUESTS.length}`);
  const questList = document.getElementById("quest-list");
  if (questList) questList.innerHTML = remaining.length ? remaining.slice(0, 3).map((q) => {
    const progress = Math.min(q.target, game.questProgress(q));
    return `<div class="quest-item"><div><span>${esc(q.description)}</span><b>${progress}/${q.target}</b></div><div class="quest-progress"><i style="width:${progress / q.target * 100}%"></i></div></div>`;
  }).join("") : `<div class="quest-complete">${icon("check")} Đạo lộ đã viên mãn</div>`;
  const interaction = game.nearestInteraction();
  const prompt = document.getElementById("interaction-prompt");
  if (prompt) { prompt.classList.toggle("hidden", !interaction); if (interaction) prompt.querySelector("span").textContent = interaction.label; }
  const death = document.getElementById("death-overlay");
  if (death) death.classList.toggle("hidden", !game.dead);
  renderSkillDock();
  drawMinimap();
}

function renderSkillDock() {
  const dock = document.getElementById("skill-dock");
  if (!dock) return;
  const p = game.player, cls = CLASSES[p.classId];
  const basicNames = { sword: "Kiếm thuật", shadow: "Hắc kiếm", body: "Kim cương quyền", alchemist: "Linh đan phi tiêu" };
  const basic = `<button class="skill-slot basic-slot" data-basic title="Tấn công cơ bản · Space"><span class="skill-key">SPACE</span><span class="skill-icon">${pixelIcon(classPortraitUrl(cls.id), "dock-sprite", cls.name)}</span><span class="skill-name">${basicNames[cls.id]}</span></button>`;
  const skills = cls.skills.map((skill, index) => {
    const locked = p.level < skill.unlock, cooldown = game.cooldowns[skill.id] ?? 0;
    return `<button class="skill-slot ${locked ? "locked" : ""}" data-skill="${index}" title="${esc(skill.description)}"><span class="skill-key">${skill.key}</span><span class="skill-icon">${locked ? icon("lock") : icon(skill.type === "heal" || skill.type === "buff" ? "flask" : skill.type === "shield" ? "shield" : "spark")}</span><span class="skill-name">${skill.name}</span><span class="skill-mp">${skill.mp}</span>${cooldown > 0 ? `<span class="cooldown-mask" style="height:${Math.min(100, cooldown / skill.cooldown * 100)}%"></span><span class="cooldown-text">${cooldown.toFixed(1)}</span>` : ""}${locked ? `<span class="skill-unlock">LV.${skill.unlock}</span>` : ""}</button>`;
  }).join("");
  const pills = ["heal", "mana", "defense", "attack"].map((id) => `<button class="skill-slot pill-slot" data-pill="${id}" title="${PILLS[id].description} · ${PILLS[id].key}"><span class="skill-key">${PILLS[id].key}</span><span class="skill-icon pill-art" style="color:${PILLS[id].color}">${pillIcon(id)}</span><span class="skill-name">${PILLS[id].name.replace(" Đan", "")}</span><span class="pill-count">×${p.pills[id] ?? 0}</span></button>`).join("");
  const signature = JSON.stringify([p.classId, p.level, p.pills, cls.skills.map((skill) => Math.ceil((game.cooldowns[skill.id] ?? 0) * 10))]);
  if (dock.dataset.signature === signature) return;
  dock.dataset.signature = signature;
  dock.innerHTML = basic + skills + `<span class="dock-divider"></span>` + pills;
}

function drawMinimap() {
  const map = document.getElementById("minimap");
  if (!map) return;
  const ctx = map.getContext("2d"), w = map.width, h = map.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#14231f"; ctx.fillRect(0, 0, w, h);
  for (const zone of ZONES) {
    const x = zone.x / WORLD.width * w, y = zone.y / WORLD.height * h, zw = zone.w / WORLD.width * w, zh = zone.h / WORLD.height * h;
    ctx.fillStyle = game.player.discovered.includes(zone.id) ? zone.color : "#1d2926";
    ctx.fillRect(x + 1, y + 1, zw - 2, zh - 2);
    ctx.strokeStyle = zone.accent + "55"; ctx.strokeRect(x + 1, y + 1, zw - 2, zh - 2);
  }
  ctx.strokeStyle = "#8b8761"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(250 / WORLD.width * w, 220 / WORLD.height * h); ctx.lineTo(780 / WORLD.width * w, 280 / WORLD.height * h); ctx.lineTo(780 / WORLD.width * w, 780 / WORLD.height * h); ctx.lineTo(1380 / WORLD.width * w, 500 / WORLD.height * h); ctx.stroke();
  for (const e of game.enemies) {
    if (e.dead || !e.boss || !game.player.discovered.includes(e.zone)) continue;
    ctx.fillStyle = "#e06b55"; ctx.fillRect(e.x / WORLD.width * w - 2, e.y / WORLD.height * h - 2, 4, 4);
  }
  ctx.fillStyle = "#f4e7c3"; ctx.beginPath(); ctx.arc(game.player.x / WORLD.width * w, game.player.y / WORLD.height * h, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#68d8ff"; ctx.beginPath(); ctx.arc(game.player.x / WORLD.width * w, game.player.y / WORLD.height * h, 5, 0, Math.PI * 2); ctx.stroke();
}

function updateSaveIndicator() {
  const button = hud.querySelector('[data-action="save"]');
  if (button) { button.classList.add("saved"); setTimeout(() => button.classList.remove("saved"), 700); }
}

function openModal(name) {
  if (game.mode !== "playing" || game.dead) return;
  currentModal = name;
  if (name === "inventory" && !selectedItemId) selectedItemId = game.player.inventory[0]?.id ?? game.player.equipment.weapon?.id ?? null;
  game.setModalOpen(true);
  modalRoot.classList.add("open");
  renderModal();
}

function closeModal() {
  currentModal = null;
  game.setModalOpen(false);
  modalRoot.classList.remove("open");
  modalRoot.innerHTML = "";
}

function modalShell(title, kicker, content) {
  return `<div class="modal-backdrop"><section class="modal-panel"><header class="modal-header"><div><span class="modal-kicker">${kicker}</span><h2>${title}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Đóng">${icon("close")}</button></header><nav class="modal-tabs">${[["character", "Nhân vật", "user"], ["inventory", "Trang bị", "bag"], ["skills", "Kỹ năng", "spark"], ["recipes", "Đan phương", "flask"], ["map", "Bản đồ", "map"]].map(([id, label, iconName]) => `<button class="${currentModal === id ? "active" : ""}" data-modal="${id}">${icon(iconName)}${label}</button>`).join("")}</nav><div class="modal-content">${content}</div></section></div>`;
}

function renderModal() {
  if (!currentModal) return;
  let title = "", kicker = "", content = "";
  if (currentModal === "character") { title = "Nhân vật tu luyện"; kicker = "ĐẠO TÂM & THUỘC TÍNH"; content = characterContent(); }
  if (currentModal === "inventory") { title = "Kho trang bị"; kicker = "VŨ KHÍ & BẢO VẬT"; content = inventoryContent(); }
  if (currentModal === "skills") { title = "Huyền công"; kicker = "KỸ NĂNG THEO ĐẠO"; content = skillsContent(); }
  if (currentModal === "recipes") { title = "Đan phương"; kicker = "LINH THẢO HÓA LINH ĐAN"; content = recipesContent(); }
  if (currentModal === "map") { title = "Linh mạch đồ"; kicker = "THẾ GIỚI MỞ"; content = mapContent(); }
  modalRoot.innerHTML = modalShell(title, kicker, content);
}

function statLine(label, value) { return `<div class="stat-line"><span>${label}</span><b>${value}</b></div>`; }

function characterContent() {
  const p = game.player, cls = CLASSES[p.classId], s = game.stats;
  const needed = xpForLevel(p.level);
  return `<div class="character-layout"><section class="character-identity" style="--class-color:${cls.color}"><div class="character-portrait">${pixelIcon(classPortraitUrl(p.classId), "character-sprite", cls.name)}</div><span class="detail-kicker">${cls.title}</span><h3>${cls.name}</h3><p>${esc(p.name)}</p><div class="character-level"><b>${p.level}</b><span>/ ${MAX_LEVEL}<small>CẤP ĐỘ</small></span></div><div class="xp-large"><i style="width:${p.level >= MAX_LEVEL ? 100 : p.xp / needed * 100}%"></i></div><div class="xp-caption"><span>${cultivationFor(p.level)}</span><b>${p.level >= MAX_LEVEL ? "ĐÃ ĐẠT TỐI ĐA" : `${formatNumber(p.xp)} / ${formatNumber(needed)} XP`}</b></div><div class="character-records"><span>${icon("skull")}<b>${p.kills}</b> linh thú</span><span>${icon("spark")}<b>${p.bossKills}</b> boss</span><span>${icon("clock")}<b>${Math.floor((p.playTime ?? 0) / 60)}</b> phút</span></div></section><section class="character-stats"><div class="section-label">THUỘC TÍNH CƠ BẢN</div><div class="stats-grid">${statLine("Sinh lực", formatNumber(s.maxHp))}${statLine("Linh lực", formatNumber(s.maxMp))}${statLine("Tấn công", s.attack)}${statLine("Phòng ngự", s.defense)}${statLine("Chí mạng", `${Math.round(s.crit * 100)}%`)}${statLine("Tốc độ", s.speed)}</div><div class="section-label equipment-label">TRANG BỊ ĐANG DÙNG</div><div class="equipped-mini">${Object.entries(ITEM_BASES).map(([slot, base]) => { const item = p.equipment[slot]; return `<button data-modal="inventory" class="equipped-mini-row"><span style="color:${item ? qualityById(item.quality).color : "#63716b"}">${item ? itemIcon(item) : icon(base.icon)}</span><div><small>${base.label}</small><b>${item ? esc(item.name) : "Chưa trang bị"}</b></div>${item ? `<em>Lv.${item.level}</em>` : ""}</button>`; }).join("")}</div>${game.buffs.length ? `<div class="active-buffs"><div class="section-label">HIỆU ỨNG ĐANG CÓ</div>${game.buffs.map((b) => `<span>${b.stat === "attack" ? "Tấn công" : "Phòng ngự"} +${Math.round((b.multiplier - 1) * 100)}% · ${Math.ceil(b.until - game.time)}s</span>`).join("")}</div>` : ""}</section></div>`;
}

function itemStats(item) {
  const labels = { attack: "Tấn công", defense: "Phòng ngự", maxHp: "Sinh lực", maxMp: "Linh lực", crit: "Chí mạng" };
  return Object.entries(item.stats).map(([key, value]) => `<span>${labels[key] ?? key} <b>+${key === "crit" ? Math.round(value * 100) + "%" : formatNumber(value)}</b></span>`).join("");
}

function itemCard(item, equipped = false) {
  const quality = qualityById(item.quality), base = ITEM_BASES[item.slot];
  return `<button class="item-card ${selectedItemId === item.id ? "selected" : ""}" data-item="${item.id}" style="--item-color:${quality.color}"><span class="item-icon">${itemIcon(item)}</span><span class="item-card-copy"><b>${esc(item.name)}</b><small>${base.label} · Cấp ${item.level}</small></span>${equipped ? `<em>ĐANG DÙNG</em>` : `<strong>${itemScore(item)}</strong>`}</button>`;
}

function inventoryContent() {
  const p = game.player;
  const allItems = [...Object.values(p.equipment).filter(Boolean), ...p.inventory];
  const selected = allItems.find((item) => item.id === selectedItemId) ?? allItems[0];
  if (selected) selectedItemId = selected.id;
  const equipped = Object.entries(ITEM_BASES).map(([slot, base]) => { const item = p.equipment[slot]; return `<button class="equip-slot ${item ? "filled" : ""}" data-item="${item?.id ?? ""}" style="--item-color:${item ? qualityById(item.quality).color : "#63716b"}"><span>${item ? itemIcon(item) : icon(base.icon)}</span><div><small>${base.label}</small><b>${item ? esc(item.name) : "Trống"}</b>${item ? `<em>Lv.${item.level} · ${qualityById(item.quality).name}</em>` : ""}</div></button>`; }).join("");
  return `<div class="inventory-layout"><section class="inventory-left"><div class="section-label">TRANG BỊ ĐANG DÙNG</div><div class="equip-slots">${equipped}</div><div class="inventory-stats"><span>Sức mạnh trang bị</span><b>${formatNumber(Object.values(p.equipment).reduce((sum, item) => sum + itemScore(item), 0))}</b></div><p class="muted-note">Trang bị cao hơn cấp nhân vật sẽ chưa thể sử dụng.</p></section><section class="inventory-right"><div class="section-label inventory-label">KHO ĐỒ <span>${p.inventory.length}/30</span></div><div class="item-grid">${p.inventory.length ? p.inventory.map((item) => itemCard(item)).join("") : `<div class="empty-state">${icon("bag")}<b>Kho đồ đang trống</b><span>Đánh bại linh thú để tìm bảo vật.</span></div>`}</div>${selected ? `<div class="item-detail" style="--item-color:${qualityById(selected.quality).color}"><div class="item-detail-heading"><span>${itemIcon(selected)}</span><div><small>${ITEM_BASES[selected.slot].label} · Cấp ${selected.level}</small><h3>${esc(selected.name)}</h3></div><b>${itemScore(selected)}</b></div><div class="item-stat-list">${itemStats(selected)}</div><div class="item-detail-actions">${p.equipment[selected.slot]?.id === selected.id ? `<button class="button ghost small" data-unequip="${selected.slot}">Tháo ra</button>` : `<button class="button primary small" data-equip="${selected.id}" ${p.level < selected.level ? "disabled" : ""}>${p.level < selected.level ? `Cần cấp ${selected.level}` : "Trang bị"}</button>`}<button class="button ghost small" data-sell="${selected.id}" ${p.equipment[selected.slot]?.id === selected.id ? "disabled" : ""}>Bán · ${formatNumber(selected.value)} vàng</button></div></div>` : ""}</section></div>`;
}

function skillsContent() {
  const p = game.player, cls = CLASSES[p.classId];
  return `<div class="skills-layout"><section class="skills-class-banner" style="--class-color:${cls.color}"><span class="skills-portrait">${pixelIcon(classPortraitUrl(p.classId), "skills-sprite", cls.name)}</span><div><span class="detail-kicker">HUYỀN CÔNG CỦA</span><h3>${cls.name}</h3><p>${cls.description}</p></div><b>CẤP ${p.level}</b></section><div class="skill-list">${cls.skills.map((skill, index) => { const locked = p.level < skill.unlock, cooldown = game.cooldowns[skill.id] ?? 0; return `<article class="skill-card ${locked ? "locked" : ""}" style="--class-color:${cls.color}"><div class="skill-card-key">${skill.key}</div><div class="skill-card-main"><div class="skill-card-title"><h3>${skill.name}</h3>${locked ? `<span>${icon("lock")} Mở khóa cấp ${skill.unlock}</span>` : cooldown > 0 ? `<span>Đang hồi ${cooldown.toFixed(1)}s</span>` : `<span class="ready">${icon("check")} Sẵn sàng</span>`}</div><p>${skill.description}</p><div class="skill-card-meta"><span>${icon("spark")} ${skill.mp} linh lực</span><span>${icon("clock")} ${skill.cooldown}s hồi chiêu</span><span>Sát thương ×${skill.power || "—"}</span></div></div></article>`; }).join("")}</div><div class="skill-tip">${icon("crosshair")}<p><b>Mẹo chiến đấu:</b> Dùng chuột để chỉ hướng, Space tấn công cơ bản. Kỹ năng Q/E/R tiêu hao linh lực và có thời gian hồi chiêu.</p></div></div>`;
}

function recipesContent() {
  const p = game.player;
  return `<div class="recipes-layout"><section class="pill-inventory"><div class="section-label">LINH ĐAN TRONG TÚI</div><div class="pill-list">${Object.entries(PILLS).map(([id, pill]) => `<button data-use-pill="${id}" class="pill-chip" style="--pill-color:${pill.color}" ${!p.pills[id] ? "disabled" : ""}><span>${pillIcon(id)}</span><div><b>${pill.name}</b><small>${pill.description}</small></div><em>×${p.pills[id] ?? 0}</em>${pill.key ? `<kbd>${pill.key}</kbd>` : ""}</button>`).join("")}</div></section><div class="section-label recipe-label">CÔNG THỨC LUYỆN ĐAN</div><div class="recipe-grid">${RECIPES.map((recipe) => { const locked = p.level < recipe.unlock; const canCraft = !locked && Object.entries(recipe.ingredients).every(([id, count]) => (p.ingredients[id] ?? 0) >= count); return `<article class="recipe-card ${locked ? "locked" : ""}"><div class="recipe-heading"><span class="recipe-icon">${pillIcon(recipe.pill)}</span><div><h3>${recipe.name}</h3><small>${locked ? `Mở khóa ở cấp ${recipe.unlock}` : "Công thức đã học"}</small></div>${locked ? icon("lock") : icon("check")}</div><p>${recipe.description}</p><div class="recipe-ingredients">${Object.entries(recipe.ingredients).map(([id, count]) => `<span class="${(p.ingredients[id] ?? 0) >= count ? "have" : "missing"}" style="--ingredient-color:${INGREDIENTS[id].color}">${icon("herb")} ${INGREDIENTS[id].name} <b>${p.ingredients[id] ?? 0}/${count}</b></span>`).join("")}</div><button class="button ${canCraft ? "primary" : "ghost"} small craft-button" data-craft="${recipe.id}" ${!canCraft ? "disabled" : ""}>${locked ? `Cần cấp ${recipe.unlock}` : canCraft ? `Luyện ${recipe.name}` : "Thiếu nguyên liệu"}</button></article>`; }).join("")}</div><p class="muted-note recipe-note">Thu hái thảo dược bằng F trong thế giới. Nguyên liệu cũng rơi từ linh thú và boss.</p></div>`;
}

function mapContent() {
  const p = game.player;
  const bossByZone = { valley: "Hỏa Diễm Tế Xà", swamp: "U Minh Cổ Quái", peak: "Thiên Địa Tôn Giả" };
  return `<div class="map-layout"><div class="world-map"><svg viewBox="0 0 600 360" role="img" aria-label="Bản đồ bốn vùng"><defs><pattern id="mapGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#35473e" stroke-width=".5"/></pattern></defs><rect width="600" height="360" fill="#14231f"/><rect width="600" height="360" fill="url(#mapGrid)"/>${ZONES.map((z) => `<g class="map-zone ${p.discovered.includes(z.id) ? "discovered" : ""}"><rect x="${z.x / WORLD.width * 600}" y="${z.y / WORLD.height * 360}" width="${z.w / WORLD.width * 600}" height="${z.h / WORLD.height * 360}" fill="${z.color}" stroke="${z.accent}" stroke-opacity=".5"/><text x="${z.center.x / WORLD.width * 600}" y="${z.center.y / WORLD.height * 360}" fill="${z.accent}" text-anchor="middle" font-size="12" font-family="serif">${z.short}</text><text x="${z.center.x / WORLD.width * 600}" y="${z.center.y / WORLD.height * 360 + 17}" fill="#a7b0a0" text-anchor="middle" font-size="8">LV.${z.recommended}+</text></g>`).join("")}<path d="M89 79 279 101 279 281 493 180" fill="none" stroke="#b4a16a" stroke-width="3" stroke-dasharray="5 6" opacity=".65"/><circle cx="${p.x / WORLD.width * 600}" cy="${p.y / WORLD.height * 360}" r="5" fill="#f4e7c3" stroke="#68d8ff" stroke-width="2"/></svg><span class="map-compass">BẮC<br/>↑</span></div><div class="zone-list">${ZONES.map((zone) => { const discovered = p.discovered.includes(zone.id), current = game.currentZone === zone.id; const boss = bossByZone[zone.id]; return `<article class="zone-card ${current ? "current" : ""}" style="--zone-color:${zone.accent}"><div><span class="zone-index">0${ZONES.indexOf(zone) + 1}</span><div><h3>${zone.name}</h3><p>${zone.description}</p><small>${discovered ? `Khuyến nghị cấp ${zone.recommended}+${boss ? ` · ${boss}` : ""}` : "Chưa khám phá"}</small></div></div><button class="button ${current ? "ghost" : "primary"} small" data-travel="${zone.id}" ${!discovered || current ? "disabled" : ""}>${current ? "Đang ở đây" : discovered ? "Di chuyển" : icon("lock") + "Chưa khám phá"}</button></article>`; }).join("")}</div></div>`;
}

function craftRecipe(id) {
  const result = game.craftRecipe(id);
  if (result) renderModal();
}

function equipItem(id) {
  if (game.equipItem(id)) { selectedItemId = id; renderModal(); }
}

function sellItem(id) {
  if (game.sellItem(id)) { selectedItemId = game.player.inventory[0]?.id ?? null; renderModal(); }
}

hud.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "inventory" || action === "skills" || action === "recipes" || action === "map") openModal(action);
  if (action === "save") game.save(true);
  if (action === "respawn") game.respawn();
  if (action === "menu") { game.save(); game.returnToMenu(); }
});

modalRoot.addEventListener("click", (event) => {
  if (event.target.classList.contains("modal-backdrop")) return closeModal();
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.action === "close-modal") return closeModal();
  if (button.dataset.modal) return openModal(button.dataset.modal);
  if (button.dataset.item) { selectedItemId = button.dataset.item; return renderModal(); }
  if (button.dataset.equip) return equipItem(button.dataset.equip);
  if (button.dataset.sell) return sellItem(button.dataset.sell);
  if (button.dataset.unequip) { if (game.unequipItem(button.dataset.unequip)) renderModal(); return; }
  if (button.dataset.craft) return craftRecipe(button.dataset.craft);
  if (button.dataset.usePill) { game.usePill(button.dataset.usePill); return renderModal(); }
  if (button.dataset.travel) { if (game.fastTravel(button.dataset.travel)) closeModal(); return; }
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Escape") {
    event.preventDefault();
    if (currentModal) closeModal();
    else if (game.mode === "playing" && !game.dead) openModal("character");
    return;
  }
  if (game.mode !== "playing" || currentModal) return;
  const actions = { KeyI: "inventory", KeyK: "skills", KeyC: "recipes", KeyM: "map" };
  if (actions[event.code]) { event.preventDefault(); openModal(actions[event.code]); }
});

window.addEventListener("beforeunload", () => { if (game.mode === "playing") game.save(); });

let previousTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - previousTime) / 1000 || 0);
  previousTime = now;
  game.update(dt);
  game.renderer.render(game);
  if (game.mode === "playing" && now - lastUiUpdate > 120) updateHUD();
  requestAnimationFrame(frame);
}

renderStart();
requestAnimationFrame(frame);
