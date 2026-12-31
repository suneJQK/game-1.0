import "./style.css";
import {
  CLASSES, QUALITIES, ITEM_BASES, INGREDIENTS, PILLS, RECIPES, QUESTS, ZONES, WORLD,
  MAX_LEVEL, cultivationFor, xpForLevel, qualityById, itemScore, formatNumber,
  getSkillRank, getSkillStats, skillUpgradeCost, SKILL_MAX_RANK,
} from "./data.js";
import { STORY_CHAPTERS, ENDINGS, CODEX_ENTRIES, STORY_TITLE, getStoryActStatus } from "./story.js";
import { Game } from "./game.js";
import { classPortraitUrl, itemArtUrl, pillArtUrl, preloadAssets, uiIconUrl, TERRAIN_ART, GROUND_DETAIL_ART, getAssetImage } from "./assets.js";
import { terrainTileFor, terrainZoneAt } from "./world.js";

const $ = (selector) => document.querySelector(selector);
const canvas = $("#game-canvas");
const startScreen = $("#start-screen");
const hud = $("#hud");
const modalRoot = $("#modal-root");
const toastRoot = $("#toast-root");

function icon(name, className = "") {
  return `<img class="icon pixel-icon ${className}" src="${esc(uiIconUrl(name))}" alt="" aria-hidden="true" draggable="false"/>`;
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
let currentDialogue = null;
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
  if (type === "autobattle") updateHUD();
  if (type === "refresh" && game.mode === "playing" && performance.now() - lastUiUpdate > 90) updateHUD();
  if (type === "death") updateHUD();
  if (type === "open-modal") openModal(payload.modal);
  if (type === "dialogue") openDialogue(payload);
  if (type === "story" || type === "codex") {
    updateHUD();
    if (currentModal === "story") renderModal();
  }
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
      <span class="edition-label">PIXEL EDITION <i></i> V1.0</span>
    </header>
    <main class="start-layout">
      <section class="start-hero">
        <div class="eyebrow"><span></span> OPEN WORLD CULTIVATION RPG</div>
        <h1>TU <em>TIÊN</em></h1>
        <div class="hero-subtitle"><span></span><h2>CHÂN KINH <b>200</b></span></div>
        <p class="hero-description">Bước khỏi sơn môn, chinh phục linh mạch.<br/>Luyện cấp, đánh boss và tìm kiếm chân lý tối thượng.</p>
        <div class="hero-features">
          <span>${icon("map")} Thế giới mở</span><span>${icon("skull")} Boss vùng</span><span>${icon("flask")} Luyện đan</span><span>${icon("gem")} Trang bị 200 cấp</span><span>${icon("book")} 4 hồi kịch bản</span>
        </div>
        <div class="start-actions">
          ${save ? `<button class="button primary large" id="continue-button">${icon("play")}<span>Tiếp tục tu luyện<small>Cấp ${save.player.level} · ${esc(CLASSES[save.player.classId].name)}</small></span>${icon("arrow")}</button><button class="button ghost" id="start-button">Tạo nhân vật mới</button>` : `<button class="button primary large" id="start-button">${icon("play")}<span>Bắt đầu tu luyện<small>Chọn đạo của bạn ở bên phải</small></span>${icon("arrow")}</button>`}
        </div>
        <div class="start-controls"><span><kbd>WASD</kbd> Di chuyển</span><span><kbd>SPACE</kbd> Tấn công</span><span><kbd>T</kbd> Tự động đánh</span><span><kbd>F</kbd> Tương tác</span><span><kbd>J</kbd> Kịch bản</span></div>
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
    <footer class="start-footer"><span>Một hành trình tu tiên trong thế giới pixel.</span><span class="asset-credits"><a href="https://github.com/JaiGod/rpg-pixel-pack" target="_blank" rel="noreferrer">RPG Pixel Pack</a> · <a href="https://github.com/designclarity/rpg-icon-mega-pack" target="_blank" rel="noreferrer">RPG Icon Mega-Pack</a> · <a href="https://github.com/psy88620/game-assets" target="_blank" rel="noreferrer">Game Assets</a> · <a href="https://github.com/spriteai-org/free-cc0-pixel-game-kits" target="_blank" rel="noreferrer">SpriteAI CC0</a> · <a href="https://github.com/Calinou/kenney-particle-pack" target="_blank" rel="noreferrer">Kenney</a></span></footer>`;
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
        <button class="hud-button auto-battle-button ${game.autoBattle ? "active" : ""}" data-action="auto-battle" title="Tự động đánh (T)" aria-label="Tự động đánh" aria-pressed="${game.autoBattle}">${icon("crosshair")}<span>${game.autoBattle ? "Tự động ✓" : "Tự động"}</span></button>
        <button class="hud-button icon-only" data-action="save" title="Lưu game">${icon("save")}</button>
      </div>
    </div>
    <div id="boss-hud" class="boss-hud hidden"><div class="boss-heading"><span>◆ BOSS VÙNG ◆</span><strong id="boss-name"></strong><b id="boss-level"></b></div><div class="boss-bar"><i id="boss-fill"></i></div></div>
    <aside class="quest-hud glass-panel"><div class="quest-heading"><button class="quest-title-button" data-action="story" title="Kịch bản (J)">${icon("book")} ĐẠO LỘ</button><b id="quest-count"></b></div><div id="quest-list"></div></aside>
    <div id="interaction-prompt" class="interaction-prompt hidden"><kbd>F</kbd><span></span></div>
    <div class="controls-hint"><span><kbd>WASD</kbd> Di chuyển</span><span><kbd>SPACE</kbd> / chuột trái Tấn công</span><span><kbd>T</kbd> Tự động đánh</span><span><kbd>I</kbd> Trang bị</span><span><kbd>ESC</kbd> Tạm dừng</span></div>
    <div class="skill-dock" id="skill-dock"></div>
    <div class="minimap-panel glass-panel"><div class="minimap-heading"><span>BẢN ĐỒ LINH MẠCH</span><button data-action="map">M</button></div><canvas id="minimap" width="180" height="120"></canvas><div class="minimap-legend"><span>${icon("player")} Bạn</span><span>${icon("boss")} Boss</span></div></div>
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
  const autoButton = hud.querySelector('[data-action="auto-battle"]');
  if (autoButton) {
    autoButton.classList.toggle("active", game.autoBattle);
    autoButton.setAttribute("aria-pressed", String(game.autoBattle));
    const label = autoButton.querySelector("span");
    if (label) label.textContent = game.autoBattle ? "Tự động ✓" : "Tự động";
  }
  const boss = game.getNearbyBoss();
  const bossHud = document.getElementById("boss-hud");
  if (bossHud) {
    bossHud.classList.toggle("hidden", !boss);
    if (boss) { set("boss-name", boss.name); set("boss-level", `LV.${boss.level}`); width("boss-fill", boss.hp / boss.maxHp * 100); }
  }
  const remaining = QUESTS.filter((q) => !p.questsCompleted.includes(q.id));
  set("quest-count", `${p.questsCompleted.length}/${QUESTS.length}`);
  const questList = document.getElementById("quest-list");
  const story = game.getStoryProgress();
  const storyItem = `<div class="quest-item story-quest-item"><div><span>${esc(story.chapter.act)} · ${esc(story.chapter.title)}</span><b>${story.ending ? "XONG" : story.chapter.bossKind ? `${story.current}/${story.target}` : "CHỜ"}</b></div><div class="quest-progress"><i style="width:${story.current / story.target * 100}%"></i></div></div>`;
  if (questList) questList.innerHTML = storyItem + (remaining.length ? remaining.slice(0, 2).map((q) => {
    const progress = Math.min(q.target, game.questProgress(q));
    return `<div class="quest-item"><div><span>${esc(q.description)}</span><b>${progress}/${q.target}</b></div><div class="quest-progress"><i style="width:${progress / q.target * 100}%"></i></div></div>`;
  }).join("") : `<div class="quest-complete">${icon("check")} Nhiệm vụ phụ đã viên mãn</div>`);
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
  const skills = cls.skills.map((baseSkill, index) => {
    const skill = getSkillStats(p, baseSkill), rank = getSkillRank(p, baseSkill);
    const locked = p.level < skill.unlock, cooldown = game.cooldowns[skill.id] ?? 0;
    return `<button class="skill-slot ${locked ? "locked" : ""}" data-skill="${index}" title="${esc(`${skill.description} · Bậc ${rank}/${SKILL_MAX_RANK}`)}"><span class="skill-key">${skill.key}</span><span class="skill-rank-badge">R${rank}</span><span class="skill-icon">${locked ? icon("lock") : icon(skill.type === "heal" || skill.type === "buff" ? "flask" : skill.type === "shield" ? "shield" : "spark")}</span><span class="skill-name">${skill.name}</span><span class="skill-mp">${skill.mp}</span>${cooldown > 0 ? `<span class="cooldown-mask" style="height:${Math.min(100, cooldown / skill.cooldown * 100)}%"></span><span class="cooldown-text">${cooldown.toFixed(1)}</span>` : ""}${locked ? `<span class="skill-unlock">LV.${skill.unlock}</span>` : ""}</button>`;
  }).join("");
  const pills = ["heal", "mana", "defense", "attack"].map((id) => `<button class="skill-slot pill-slot" data-pill="${id}" title="${PILLS[id].description} · ${PILLS[id].key}"><span class="skill-key">${PILLS[id].key}</span><span class="skill-icon pill-art" style="color:${PILLS[id].color}">${pillIcon(id)}</span><span class="skill-name">${PILLS[id].name.replace(" Đan", "")}</span><span class="pill-count">×${p.pills[id] ?? 0}</span></button>`).join("");
  const signature = JSON.stringify([p.classId, p.level, p.pills, p.skillRanks, cls.skills.map((skill) => Math.ceil((game.cooldowns[skill.id] ?? 0) * 10))]);
  if (dock.dataset.signature === signature) return;
  dock.dataset.signature = signature;
  dock.innerHTML = basic + skills + `<span class="dock-divider"></span>` + pills;
}

function mapImage(ctx, source, x, y, width, height, frame = null) {
  const image = getAssetImage(source);
  if (!image?.complete || !image.naturalWidth) return false;
  const sx = frame?.sx ?? 0, sy = frame?.sy ?? 0;
  const sw = frame?.sw ?? image.naturalWidth, sh = frame?.sh ?? image.naturalHeight;
  ctx.drawImage(image, sx, sy, sw, sh, x, y, width, height);
  return true;
}

const mapBaseCache = new Map();

/**
 * Rasterise the world map tile-by-tile from the same terrain atlases, tile
 * selection and zone lookup used by the playable ground. This keeps the map
 * crisp (no downscale speckle) and makes paths, pools and biome borders match
 * the world automatically. One cached canvas is kept per size so the minimap
 * and the full modal map do not evict each other.
 */
function mapBase(w, h) {
  const world = game.world;
  const key = `${w}x${h}:${game.groundCanvas?._paintVersion ?? 0}`;
  const cached = mapBaseCache.get(key);
  if (cached) return cached;
  for (const existing of mapBaseCache.keys()) {
    if (existing.startsWith(`${w}x${h}:`)) mapBaseCache.delete(existing);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  const scaleX = w / WORLD.width, scaleY = h / WORLD.height;
  const tileW = 32 * scaleX, tileH = 32 * scaleY;
  const water = getAssetImage(GROUND_DETAIL_ART.swampWater);
  for (let wy = 0; wy < WORLD.height; wy += 32) {
    for (let wx = 0; wx < WORLD.width; wx += 32) {
      const zone = terrainZoneAt(wx + 16, wy + 16);
      const atlas = getAssetImage(TERRAIN_ART[zone.id].url);
      if (!atlas?.complete || !atlas.naturalWidth) continue;
      const { column, row } = terrainTileFor(world, wx, wy);
      ctx.drawImage(atlas, column * 32, row * 32, 32, 32, wx * scaleX, wy * scaleY, tileW, tileH);
      if (water?.complete && water.naturalWidth &&
        world.pools.some((pool) => ((wx + 16 - pool.x) / pool.rx) ** 2 + ((wy + 16 - pool.y) / pool.ry) ** 2 <= 1)) {
        ctx.drawImage(water, 0, 0, 32, 32, wx * scaleX, wy * scaleY, tileW, tileH);
      }
    }
  }
  mapBaseCache.set(key, canvas);
  return canvas;
}

/**
 * The world map and minimap are drawn only from the terrain atlas tiles plus
 * PNG icon markers. Undiscovered zones are dimmed with a translucent overlay.
 */
export function drawWorldMap(ctx, w, h, detailed = false) {
  const scaleX = w / WORLD.width, scaleY = h / WORLD.height;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(mapBase(w, h), 0, 0);
  // Dim by tile biome so undiscovered ground follows the real zone borders,
  // including the valley/swamp strip below the town rectangle.
  const discovered = game.player.discovered;
  const tileW = 32 * scaleX, tileH = 32 * scaleY;
  ctx.fillStyle = "rgba(6, 14, 12, .62)";
  for (let wy = 0; wy < WORLD.height; wy += 32) {
    for (let wx = 0; wx < WORLD.width; wx += 32) {
      const zone = terrainZoneAt(wx + 16, wy + 16);
      if (discovered.includes(zone.id)) continue;
      ctx.fillRect(wx * scaleX, wy * scaleY, tileW + 0.5, tileH + 0.5);
    }
  }
  if (detailed) {
    for (const zone of ZONES) {
      const discovered = game.player.discovered.includes(zone.id);
      const x = zone.center.x * scaleX, y = zone.center.y * scaleY;
      ctx.globalAlpha = discovered ? 1 : 0.5;
      ctx.fillStyle = "#101a18";
      ctx.font = "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(zone.short, x + 1, y + 1);
      ctx.fillStyle = zone.accent;
      ctx.fillText(zone.short, x, y);
      ctx.font = "9px monospace";
      ctx.fillStyle = "#eee9da";
      ctx.fillText(detectedLabel(zone), x, y + 16);
      ctx.globalAlpha = 1;
    }
    ctx.textAlign = "start";
  }
  for (const enemy of game.enemies) {
    if (enemy.dead || !enemy.boss || !game.player.discovered.includes(enemy.zone)) continue;
    mapImage(ctx, uiIconUrl("boss"),
      enemy.x * scaleX - 6, enemy.y * scaleY - 6, 12, 12);
  }
  const size = detailed ? 18 : 10;
  mapImage(ctx, uiIconUrl("player"),
    game.player.x * scaleX - size / 2,
    game.player.y * scaleY - size / 2, size, size);
}

function detectedLabel(zone) {
  return game.player.discovered.includes(zone.id) ? `LV.${zone.recommended}+` : "CHƯA KHÁM PHÁ";
}

function drawMinimap() {
  const map = document.getElementById("minimap");
  if (!map) return;
  drawWorldMap(map.getContext("2d"), map.width, map.height);
}

function updateSaveIndicator() {
  const button = hud.querySelector('[data-action="save"]');
  if (button) { button.classList.add("saved"); setTimeout(() => button.classList.remove("saved"), 700); }
}

function openModal(name) {
  if (game.mode !== "playing" || game.dead) return;
  currentModal = name;
  currentDialogue = null;
  if (name === "inventory" && !selectedItemId) selectedItemId = game.player.inventory[0]?.id ?? game.player.equipment.weapon?.id ?? null;
  game.setModalOpen(true);
  modalRoot.classList.add("open");
  renderModal();
}

function openDialogue(dialogue) {
  if (!dialogue || game.mode !== "playing" || game.dead) return;
  currentModal = "dialogue";
  currentDialogue = dialogue;
  game.setModalOpen(true);
  modalRoot.classList.add("open");
  renderModal();
}

function closeModal() {
  currentModal = null;
  currentDialogue = null;
  game.setModalOpen(false);
  modalRoot.classList.remove("open");
  modalRoot.innerHTML = "";
}

function modalShell(title, kicker, content, showTabs = true) {
  const tabs = showTabs ? `<nav class="modal-tabs">${[["character", "Nhân vật", "user"], ["inventory", "Trang bị", "bag"], ["skills", "Kỹ năng", "spark"], ["story", "Kịch bản", "book"], ["recipes", "Đan phương", "flask"], ["map", "Bản đồ", "map"]].map(([id, label, iconName]) => `<button class="${currentModal === id ? "active" : ""}" data-modal="${id}">${icon(iconName)}${label}</button>`).join("")}</nav>` : "";
  return `<div class="modal-backdrop"><section class="modal-panel"><header class="modal-header"><div><span class="modal-kicker">${kicker}</span><h2>${title}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Đóng">${icon("close")}</button></header>${tabs}<div class="modal-content">${content}</div></section></div>`;
}

function renderModal() {
  if (!currentModal) return;
  let title = "", kicker = "", content = "";
  if (currentModal === "character") { title = "Nhân vật tu luyện"; kicker = "ĐẠO TÂM & THUỘC TÍNH"; content = characterContent(); }
  if (currentModal === "inventory") { title = "Kho trang bị"; kicker = "VŨ KHÍ & BẢO VẬT"; content = inventoryContent(); }
  if (currentModal === "skills") { title = "Huyền công"; kicker = "KỸ NĂNG THEO ĐẠO"; content = skillsContent(); }
  if (currentModal === "recipes") { title = "Đan phương"; kicker = "LINH THẢO HÓA LINH ĐAN"; content = recipesContent(); }
  if (currentModal === "map") { title = "Linh mạch đồ"; kicker = "THẾ GIỚI MỞ"; content = mapContent(); }
  if (currentModal === "story") { title = "Nhật ký kịch bản"; kicker = STORY_TITLE; content = storyContent(); }
  if (currentModal === "dialogue") { title = "Đối thoại"; kicker = "KỊCH BẢN & NHÂN VẬT"; content = dialogueContent(); }
  modalRoot.innerHTML = modalShell(title, kicker, content, currentModal !== "dialogue");
  if (currentModal === "map") {
    const map = modalRoot.querySelector(".world-map-canvas");
    const paint = () => {
      if (currentModal !== "map" || !map?.isConnected) return;
      drawWorldMap(map.getContext("2d"), map.width, map.height, true);
    };
    paint();
    // The map draws every biome atlas plus swamp water, so repaint when any
    // of those finish loading (they may still be in flight on first open).
    const mapSources = new Set(Object.values(TERRAIN_ART).map((art) => art.url));
    mapSources.add(GROUND_DETAIL_ART.swampWater);
    for (const url of mapSources) {
      const image = getAssetImage(url);
      if (image && !image.complete) image.addEventListener("load", paint, { once: true });
    }
  }
}

function storyContent() {
  const p = game.player;
  const story = game.getStoryState();
  const progress = game.getStoryProgress();
  const current = progress.chapter;
  const codex = p.codex ?? [];
  const ending = ENDINGS.find((item) => item.id === story.ending);
  const chapters = STORY_CHAPTERS.map((chapter) => {
    const status = getStoryActStatus(story, chapter);
    const color = ZONES.find((zone) => zone.id === chapter.zone)?.accent ?? "#d8b56a";
    const statusLabel = status === "completed" ? "Đã hoàn thành" : status === "current" ? "Đang theo đuổi" : "Chưa mở khóa";
    const outro = status === "completed" && chapter.outro?.length
      ? `<details class="story-outro"><summary>Kết hồi</summary>${chapter.outro.map((line) => `<p>${esc(line)}</p>`).join("")}</details>`
      : "";
    return `<article class="story-chapter ${status}" style="--story-color:${color}"><div class="story-chapter-heading"><span>${chapter.act}</span><b>${statusLabel}</b></div><h3>${esc(chapter.title)}</h3><p>${esc(chapter.summary)}</p><small>${esc(chapter.objective)}</small>${outro}</article>`;
  }).join("");
  const codexHtml = CODEX_ENTRIES.map((entry) => {
    const unlocked = codex.includes(entry.id);
    return `<article class="codex-entry ${unlocked ? "unlocked" : "locked"}"><div><span>${unlocked ? icon("book") : icon("lock")}</span><b>${unlocked ? esc(entry.title) : "Chưa khám phá"}</b></div><p>${unlocked ? esc(entry.text) : "Khám phá vùng hoặc đánh bại boss để mở khóa tri thức này."}</p></article>`;
  }).join("");
  return `<div class="story-layout"><section class="story-current-panel" style="--story-color:${ZONES.find((zone) => zone.id === current.zone)?.accent ?? "#d8b56a"}"><span class="detail-kicker">${current.act} · ${STORY_TITLE}</span><h3>${esc(current.title)}</h3><p>${esc(current.summary)}</p><div class="story-objective"><b>MỤC TIÊU HIỆN TẠI</b><span>${esc(current.objective)}</span></div><div class="story-progress"><i style="width:${progress.current / progress.target * 100}%"></i></div>${ending ? `<div class="ending-card"><b>KẾT THÚC: ${esc(ending.name)}</b><p>${esc(ending.epilogue[0])}</p></div>` : `<p class="muted-note">${current.bossKind ? "Hoàn thành mục tiêu để mở hồi tiếp theo." : "Hãy trò chuyện với Thanh Vân Cổ để đưa ra lựa chọn."}</p>`}</section><section class="story-chapter-list">${chapters}</section><section class="codex-panel"><div class="section-label">KHO TRI THỨC · ${codex.length}/${CODEX_ENTRIES.length}</div><div class="codex-grid">${codexHtml}</div></section></div>`;
}

function dialogueContent() {
  const dialogue = currentDialogue;
  if (!dialogue) return "";
  const choices = dialogue.choices?.length
    ? `<div class="dialogue-choices">${dialogue.choices.map((choice) => `<button class="dialogue-choice" data-story-choice="${esc(choice.id)}"><b>${esc(choice.label)}</b><span>${esc(choice.description)}</span></button>`).join("")}</div><button class="button ghost small" data-action="close-modal">Để sau</button>`
    : `<button class="button primary" data-action="close-modal">Tiếp tục hành trình</button>`;
  return `<div class="dialogue-scene"><div class="dialogue-speaker"><span class="dialogue-portrait">${pixelIcon(classPortraitUrl(dialogue.npcId ?? dialogue.spriteClass ?? "elder"), "dialogue-sprite", dialogue.name)}</span><div><span class="detail-kicker">NHÂN VẬT</span><h3>${esc(dialogue.name)}</h3><p>${esc(dialogue.role ?? "")}</p></div></div><div class="dialogue-lines">${dialogue.lines.map((line) => `<p>${esc(line)}</p>`).join("")}</div>${choices}</div>`;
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
  const cards = cls.skills.map((baseSkill) => {
    const skill = getSkillStats(p, baseSkill), rank = getSkillRank(p, baseSkill);
    const locked = p.level < skill.unlock, cooldown = game.cooldowns[skill.id] ?? 0;
    const maxed = rank >= SKILL_MAX_RANK, cost = skillUpgradeCost(rank);
    const points = p.skillPoints ?? 0, canUpgrade = !locked && !maxed && points >= cost;
    const status = locked ? `<span>${icon("lock")} Mở khóa cấp ${skill.unlock}</span>` : cooldown > 0 ? `<span>Đang hồi ${cooldown.toFixed(1)}s</span>` : `<span class="ready">${icon("check")} Sẵn sàng</span>`;
    const upgradeLabel = locked ? `Cần cấp ${skill.unlock}` : maxed ? "Đã tối đa" : canUpgrade ? `Nâng bậc · ${cost} điểm` : `Cần ${cost} điểm`;
    return `<article class="skill-card ${locked ? "locked" : ""}" style="--class-color:${cls.color}"><div class="skill-card-key">${skill.key}</div><div class="skill-card-main"><div class="skill-card-title"><h3>${skill.name} <small class="skill-rank-label">BẬC ${rank}/${SKILL_MAX_RANK}</small></h3>${status}</div><p>${skill.description}</p><div class="skill-card-meta"><span>${icon("spark")} ${skill.mp} linh lực</span><span>${icon("clock")} ${skill.cooldown}s hồi chiêu</span><span>Sức mạnh ${skill.power ? `×${skill.power.toFixed(2)}` : "—"}</span></div><div class="skill-upgrade-row"><span>${maxed ? "Đã đạt giới hạn bậc" : `Bậc tiếp theo: +15% sức mạnh · -5% hồi chiêu`}</span><button class="button ${canUpgrade ? "primary" : "ghost"} small" data-upgrade-skill="${skill.id}" ${canUpgrade ? "" : "disabled"}>${upgradeLabel}</button></div></div></article>`;
  }).join("");
  return `<div class="skills-layout"><section class="skills-class-banner" style="--class-color:${cls.color}"><span class="skills-portrait">${pixelIcon(classPortraitUrl(p.classId), "skills-sprite", cls.name)}</span><div><span class="detail-kicker">HUYỀN CÔNG CỦA</span><h3>${cls.name}</h3><p>${cls.description}</p></div><b>CẤP ${p.level} · ${p.skillPoints ?? 0} ĐIỂM</b></section><div class="skill-list">${cards}</div><div class="skill-tip">${icon("crosshair")}<p><b>Mẹo chiến đấu:</b> Mỗi cấp nhận 1 điểm kỹ năng. Nâng bậc I–V để tăng sức mạnh, giảm hồi chiêu và tiết kiệm linh lực. Nhấn <kbd>T</kbd> để bật/tắt tự động đánh.</p></div></div>`;
}

function recipesContent() {
  const p = game.player;
  return `<div class="recipes-layout"><section class="pill-inventory"><div class="section-label">LINH ĐAN TRONG TÚI</div><div class="pill-list">${Object.entries(PILLS).map(([id, pill]) => `<button data-use-pill="${id}" class="pill-chip" style="--pill-color:${pill.color}" ${!p.pills[id] ? "disabled" : ""}><span>${pillIcon(id)}</span><div><b>${pill.name}</b><small>${pill.description}</small></div><em>×${p.pills[id] ?? 0}</em>${pill.key ? `<kbd>${pill.key}</kbd>` : ""}</button>`).join("")}</div></section><div class="section-label recipe-label">CÔNG THỨC LUYỆN ĐAN</div><div class="recipe-grid">${RECIPES.map((recipe) => { const locked = p.level < recipe.unlock; const canCraft = !locked && Object.entries(recipe.ingredients).every(([id, count]) => (p.ingredients[id] ?? 0) >= count); return `<article class="recipe-card ${locked ? "locked" : ""}"><div class="recipe-heading"><span class="recipe-icon">${pillIcon(recipe.pill)}</span><div><h3>${recipe.name}</h3><small>${locked ? `Mở khóa ở cấp ${recipe.unlock}` : "Công thức đã học"}</small></div>${locked ? icon("lock") : icon("check")}</div><p>${recipe.description}</p><div class="recipe-ingredients">${Object.entries(recipe.ingredients).map(([id, count]) => `<span class="${(p.ingredients[id] ?? 0) >= count ? "have" : "missing"}" style="--ingredient-color:${INGREDIENTS[id].color}">${icon("herb")} ${INGREDIENTS[id].name} <b>${p.ingredients[id] ?? 0}/${count}</b></span>`).join("")}</div><button class="button ${canCraft ? "primary" : "ghost"} small craft-button" data-craft="${recipe.id}" ${!canCraft ? "disabled" : ""}>${locked ? `Cần cấp ${recipe.unlock}` : canCraft ? `Luyện ${recipe.name}` : "Thiếu nguyên liệu"}</button></article>`; }).join("")}</div><p class="muted-note recipe-note">Thu hái thảo dược bằng F trong thế giới. Nguyên liệu cũng rơi từ linh thú và boss.</p></div>`;
}

function mapContent() {
  const p = game.player;
  const bossByZone = { valley: "Hỏa Diễm Tế Xà", swamp: "U Minh Cổ Quái", peak: "Thiên Địa Tôn Giả" };
  const zones = ZONES.map((zone) => {
    const discovered = p.discovered.includes(zone.id), current = game.currentZone === zone.id;
    const boss = bossByZone[zone.id];
    return `<article class="zone-card ${current ? "current" : ""}" style="--zone-color:${zone.accent}"><div><span class="zone-index">0${ZONES.indexOf(zone) + 1}</span><div><h3>${zone.name}</h3><p>${zone.description}</p><small>${discovered ? `Khuyến nghị cấp ${zone.recommended}+${boss ? ` · ${boss}` : ""}` : "Chưa khám phá"}</small></div></div><button class="button ${current ? "ghost" : "primary"} small" data-travel="${zone.id}" ${!discovered || current ? "disabled" : ""}>${current ? "Đang ở đây" : discovered ? "Di chuyển" : icon("lock") + "Chưa khám phá"}</button></article>`;
  }).join("");
  return `<div class="map-layout"><div class="world-map"><canvas class="world-map-canvas" width="600" height="360" role="img" aria-label="Bản đồ bốn vùng"></canvas><span class="map-compass">BẮC<br/>↑</span></div><div class="zone-list">${zones}</div></div>`;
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
  if (action === "inventory" || action === "skills" || action === "recipes" || action === "map" || action === "story") openModal(action);
  if (action === "auto-battle") { game.toggleAutoBattle(); updateHUD(); }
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
  if (button.dataset.upgradeSkill) { if (game.upgradeSkill(button.dataset.upgradeSkill)) renderModal(); return; }
  if (button.dataset.storyChoice) {
    if (game.chooseEnding(button.dataset.storyChoice)) { closeModal(); openModal("story"); }
    return;
  }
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
  const actions = { KeyI: "inventory", KeyK: "skills", KeyC: "recipes", KeyM: "map", KeyJ: "story" };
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
