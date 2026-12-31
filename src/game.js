import {
  CLASSES, MAX_LEVEL, WORLD, ZONES, ENEMY_TYPES, INGREDIENTS, PILLS, RECIPES, QUESTS,
  createPlayer, getStats, makeItem, rollQuality, xpForLevel, cultivationFor, zoneAt,
  getSkillRank, getSkillStats, skillUpgradeCost, SKILL_MAX_RANK,
} from "./data.js";
import {
  STORY_CHAPTERS, ENDINGS, DIALOGUES, CODEX_ENTRIES, createStoryState,
  getStoryChapter as getStoryChapterFromState, normalizeStoryState,
} from "./story.js";
import { generateWorld, buildGroundCanvas, isBlocked, mulberry32 } from "./world.js";
import { Renderer, VIEW_W, VIEW_H } from "./render.js";

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export class Game {
  constructor(canvas, onEvent = () => {}) {
    this.canvas = canvas;
    this.onEvent = onEvent;
    this.worldWidth = WORLD.width;
    this.worldHeight = WORLD.height;
    this.world = generateWorld();
    this.groundCanvas = buildGroundCanvas(this.world);
    this.renderer = new Renderer(canvas, this.world, this.groundCanvas);
    this.player = createPlayer("sword");
    this.stats = getStats(this.player);
    this.player.hp = this.stats.maxHp;
    this.player.mp = this.stats.maxMp;
    this.mode = "menu";
    this.modalOpen = false;
    this.time = 0;
    this.camera = { x: 0, y: 0 };
    this.keys = {};
    this.mouse = { x: VIEW_W / 2, y: VIEW_H / 2, active: false };
    this.cooldowns = {};
    this.autoBattle = false;
    this.autoTarget = null;
    this.autoSkillTimer = 0;
    this.buffs = [];
    this.shake = 0;
    this.saveTimer = 0;
    this.resetEntities();
    this.updateCamera(1, true);
    this.bindInput();
  }

  emit(type, payload = {}) {
    this.onEvent?.(type, payload);
  }

  toast(message, type = "info") {
    this.emit("toast", { message, type });
  }

  refresh() {
    this.emit("refresh");
  }

  resetEntities() {
    this.enemies = [];
    this.projectiles = [];
    this.effects = [];
    this.particles = [];
    this.floaters = [];
    this.telegraphs = [];
    this.loots = [];
    this.nodes = this.world.nodes.map((n) => ({ ...n, active: true, respawn: 0 }));
    // A persistent campfire sprite sheet makes the hub feel alive from the first frame.
    this.spawnFx("campfire", 198, 198, { seed: 3 }, null);
    this.spawnInitialEnemies();
  }

  start(classId = "sword", saved = null) {
    const base = createPlayer(classId);
    if (saved) {
      this.player = {
        ...base,
        ...saved,
        equipment: { ...base.equipment, ...(saved.equipment ?? {}) },
        inventory: Array.isArray(saved.inventory) ? saved.inventory : [],
        ingredients: { ...base.ingredients, ...(saved.ingredients ?? {}) },
        pills: { ...base.pills, ...(saved.pills ?? {}) },
        discovered: Array.isArray(saved.discovered) && saved.discovered.length ? saved.discovered : ["town"],
        bossKillsByType: { ...(saved.bossKillsByType ?? {}) },
        questsCompleted: Array.isArray(saved.questsCompleted) ? saved.questsCompleted : [],
        codex: Array.isArray(saved.codex) ? saved.codex : ["town"],
      };
    } else {
      this.player = base;
    }
    this.player.skillRanks = { ...(this.player.skillRanks ?? {}) };
    this.player.skillPoints = Math.max(0, Math.floor(Number(this.player.skillPoints) || 0));
    this.player.story = normalizeStoryState(this.player.story, this.player.bossKillsByType);
    this.player.codex = Array.isArray(this.player.codex) ? this.player.codex : ["town"];
    if (!this.player.codex.includes("town")) this.player.codex.unshift("town");
    this.player.level = clamp(Math.floor(Number(this.player.level) || 1), 1, MAX_LEVEL);
    if (!this.player.discovered.includes("town")) this.player.discovered.unshift("town");
    this.stats = getStats(this.player);
    if (!saved) {
      this.player.hp = this.stats.maxHp;
      this.player.mp = this.stats.maxMp;
    } else {
      const savedHp = Number(this.player.hp);
      this.player.hp = savedHp > 0 ? clamp(savedHp, 1, this.stats.maxHp) : this.stats.maxHp;
      this.player.mp = clamp(Number.isFinite(Number(this.player.mp)) ? Number(this.player.mp) : this.stats.maxMp, 0, this.stats.maxMp);
    }
    this.player.x = clamp(Number(this.player.x) || 250, 20, WORLD.width - 20);
    this.player.y = clamp(Number(this.player.y) || 285, 20, WORLD.height - 20);
    this.player.moving = false;
    this.player.facing = 1;
    this.player.direction = "down";
    this.player.attackAnim = 0;
    this.player.shield = 0;
    this.player.invuln = 0;
    this.player.attackCooldown = 0;
    this.cooldowns = {};
    this.autoBattle = false;
    this.autoTarget = null;
    this.autoSkillTimer = 0;
    this.buffs = [];
    this.keys = {};
    this.mode = "playing";
    this.modalOpen = false;
    this.dead = false;
    this.time = 0;
    this.shake = 0;
    this.saveTimer = 0;
    this.currentZone = zoneAt(this.player.x, this.player.y).id;
    this.unlockCodex(this.currentZone, true);
    this.resetEntities();
    this.updateCamera(1, true);
    this.emit("started", { player: this.player });
    this.refresh();
  }

  returnToMenu() {
    this.mode = "menu";
    this.modalOpen = false;
    this.keys = {};
    this.autoBattle = false;
    this.autoTarget = null;
    this.emit("menu");
  }

  serialize() {
    const p = this.player;
    return {
      version: 1,
      savedAt: Date.now(),
      player: {
        classId: p.classId, name: p.name, level: p.level, xp: p.xp, gold: p.gold, spiritStones: p.spiritStones,
        skillPoints: p.skillPoints ?? 0, skillRanks: p.skillRanks ?? {},
        hp: p.hp, mp: p.mp, equipment: p.equipment, inventory: p.inventory, ingredients: p.ingredients, pills: p.pills,
        x: p.x, y: p.y, discovered: p.discovered, kills: p.kills, bossKills: p.bossKills, herbs: p.herbs,
        questsCompleted: p.questsCompleted, playTime: p.playTime, bossKillsByType: p.bossKillsByType ?? {},
        story: p.story ?? createStoryState(), codex: p.codex ?? ["town"],
      },
    };
  }

  save(manual = false) {
    try {
      localStorage.setItem("tu-tien-chan-kinh-200-v1", JSON.stringify(this.serialize()));
      if (manual) this.toast("Đã lưu tiến trình tu luyện.", "success");
      this.emit("saved");
      return true;
    } catch {
      if (manual) this.toast("Trình duyệt không thể lưu game.", "error");
      return false;
    }
  }

  bindInput() {
    window.addEventListener("keydown", (event) => {
      if (this.mode !== "playing" || this.modalOpen) return;
      const gameKeys = ["Space", "KeyQ", "KeyE", "KeyR", "KeyT", "KeyF", "Digit1", "Digit2", "Digit3", "Digit4", "KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      if (gameKeys.includes(event.code)) event.preventDefault();
      this.keys[event.code] = true;
      if (event.repeat) return;
      if (event.code === "Space") this.basicAttack();
      if (event.code === "KeyQ") this.useSkill(0);
      if (event.code === "KeyE") this.useSkill(1);
      if (event.code === "KeyR") this.useSkill(2);
      if (event.code === "KeyT") this.toggleAutoBattle();
      if (event.code === "KeyF") this.interact();
      if (event.code === "Digit1") this.usePill("heal");
      if (event.code === "Digit2") this.usePill("mana");
      if (event.code === "Digit3") this.usePill("defense");
      if (event.code === "Digit4") this.usePill("attack");
    });
    window.addEventListener("keyup", (event) => { delete this.keys[event.code]; });
    window.addEventListener("blur", () => { this.keys = {}; });
    this.canvas.addEventListener("mousemove", (event) => {
      const bounds = this.canvas.getBoundingClientRect();
      this.mouse.x = (event.clientX - bounds.left) / bounds.width * VIEW_W;
      this.mouse.y = (event.clientY - bounds.top) / bounds.height * VIEW_H;
      this.mouse.active = true;
    });
    this.canvas.addEventListener("mousedown", (event) => {
      if (event.button === 0 && this.mode === "playing" && !this.modalOpen) this.basicAttack();
    });
  }

  setModalOpen(open) {
    this.modalOpen = open;
    if (open) this.keys = {};
  }

  refreshStats() {
    this.stats = getStats(this.player);
    this.player.hp = clamp(this.player.hp, 0, this.stats.maxHp);
    this.player.mp = clamp(this.player.mp, 0, this.stats.maxMp);
  }

  getStoryState() {
    // Saved games are migrated in start(); never infer progress again during play.
    this.player.story = normalizeStoryState(this.player.story, {});
    return this.player.story;
  }

  getCurrentStoryChapter() {
    return getStoryChapterFromState(this.getStoryState());
  }

  getStoryProgress() {
    const story = this.getStoryState();
    const chapter = getStoryChapterFromState(story);
    const kills = chapter.bossKind ? (this.player.bossKillsByType?.[chapter.bossKind] ?? 0) : 0;
    return {
      chapter, number: story.chapter, completed: story.completed, ending: story.ending,
      current: chapter.bossKind ? Math.min(1, kills) : story.ending ? 1 : 0,
      target: 1,
    };
  }

  unlockCodex(id, silent = false) {
    if (!CODEX_ENTRIES.some((entry) => entry.id === id)) return false;
    this.player.codex ??= [];
    if (this.player.codex.includes(id)) return false;
    this.player.codex.push(id);
    if (!silent) {
      const entry = CODEX_ENTRIES.find((item) => item.id === id);
      this.toast(`Đã ghi vào nhật ký: ${entry.title}`, "quest");
      this.emit("codex", { id });
    }
    return true;
  }

  completeStoryChapterForBoss(kind) {
    const story = this.getStoryState();
    let chapter = getStoryChapterFromState(story);
    if (!chapter?.bossKind || chapter.bossKind !== kind || story.completed.includes(chapter.id)) return false;
    const completedChapters = [];
    while (chapter?.bossKind && !story.completed.includes(chapter.id)) {
      const alreadyDefeated = (this.player.bossKillsByType?.[chapter.bossKind] ?? 0) > 0;
      if (!alreadyDefeated && chapter.bossKind !== kind) break;
      story.completed.push(chapter.id);
      story.chapter = Math.min(STORY_CHAPTERS.length, STORY_CHAPTERS.indexOf(chapter) + 2);
      const reward = chapter.reward ?? {};
      this.player.gold += reward.gold ?? 0;
      this.player.spiritStones += reward.spiritStones ?? 0;
      this.unlockCodex(chapter.codex, true);
      this.toast(`${chapter.act} đã hoàn thành: ${chapter.title}`, "quest");
      completedChapters.push(chapter);
      chapter = getStoryChapterFromState(story);
    }
    if (!completedChapters.length) return false;
    this.emit("story", { type: "chapter", chapters: completedChapters, chapter: completedChapters.at(-1), nextChapter: getStoryChapterFromState(story) });
    this.refresh();
    return true;
  }

  chooseEnding(endingId) {
    const story = this.getStoryState();
    if (story.chapter !== STORY_CHAPTERS.length || story.ending) return false;
    const ending = ENDINGS.find((item) => item.id === endingId);
    if (!ending) return false;
    story.ending = ending.id;
    const reward = ending.reward ?? {};
    this.player.gold += reward.gold ?? 0;
    this.player.spiritStones += reward.spiritStones ?? 0;
    this.unlockCodex("chan-kinh", true);
    this.toast(`Kết thúc: ${ending.name}`, "quest");
    this.emit("story", { type: "ending", ending });
    this.refresh();
    return true;
  }

  getDialogue(npcId) {
    const base = DIALOGUES[npcId];
    if (!base) return null;
    const story = this.getStoryState();
    if (npcId === "elder") {
      if (story.ending) {
        const ending = ENDINGS.find((item) => item.id === story.ending);
        return { ...base, lines: ending?.epilogue ?? base.lines, choices: [] };
      }
      const chapter = getStoryChapterFromState(story);
      const flag = `intro-${chapter.id}`;
      const firstMeeting = !story.flags[flag];
      story.flags[flag] = true;
      const lines = firstMeeting ? chapter.intro : [chapter.hint ?? base.lines[0]];
      const choices = story.chapter === STORY_CHAPTERS.length
        ? ENDINGS.map((ending) => ({ id: ending.id, label: ending.name, description: ending.description }))
        : [];
      return { ...base, lines, choices };
    }
    return { ...base, lines: base.lines, choices: [] };
  }

  buffStats() {
    const stats = { ...this.stats };
    for (const buff of this.buffs) {
      if (buff.until <= this.time) continue;
      if (buff.stat === "attack") stats.attack *= buff.multiplier;
      if (buff.stat === "defense") stats.defense *= buff.multiplier;
    }
    return stats;
  }

  updateCamera(dt, snap = false) {
    const targetX = clamp(this.player.x - VIEW_W / 2, 0, WORLD.width - VIEW_W);
    const targetY = clamp(this.player.y - VIEW_H / 2, 0, WORLD.height - VIEW_H);
    if (snap) {
      this.camera.x = targetX;
      this.camera.y = targetY;
    } else {
      const k = 1 - Math.exp(-dt * 9);
      this.camera.x += (targetX - this.camera.x) * k;
      this.camera.y += (targetY - this.camera.y) * k;
    }
  }

  update(dt) {
    if (this.mode === "menu") {
      this.time += dt * 0.35;
      return;
    }
    if (this.mode !== "playing" || this.modalOpen || this.dead) return;
    dt = Math.min(dt, 0.05);
    this.time += dt;
    this.player.playTime = (this.player.playTime ?? 0) + dt;
    this.shake = Math.max(0, this.shake - dt * 2.5);
    this.player.invuln = Math.max(0, (this.player.invuln ?? 0) - dt);
    this.player.attackCooldown = Math.max(0, (this.player.attackCooldown ?? 0) - dt);
    this.player.attackAnim = Math.max(0, (this.player.attackAnim ?? 0) - dt);
    this.player.shield = Math.max(0, (this.player.shield ?? 0) - dt);
    for (const key of Object.keys(this.cooldowns)) this.cooldowns[key] = Math.max(0, this.cooldowns[key] - dt);
    this.buffs = this.buffs.filter((b) => b.until > this.time);
    this.autoSkillTimer = Math.max(0, (this.autoSkillTimer ?? 0) - dt);
    this.updateAutoTarget();

    this.updatePlayer(dt);
    this.updateAutoBattle(dt);
    this.updateNodes(dt);
    this.updateEnemies(dt);
    this.updateTelegraphs(dt);
    this.updateProjectiles(dt);
    this.updateEffects(dt);
    this.updateLoots(dt);
    this.updateParticles(dt);
    this.updateCamera(dt);
    this.checkZone();

    const zone = zoneAt(this.player.x, this.player.y);
    const regen = zone.id === "town" ? 4 : 1.2;
    this.player.mp = Math.min(this.stats.maxMp, this.player.mp + regen * dt);
    if (zone.id === "town") this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 2 * dt);
    this.saveTimer += dt;
    if (this.saveTimer > 15) {
      this.saveTimer = 0;
      this.save(false);
    }
    this.refresh();
  }

  toggleAutoBattle() {
    if (this.dead || this.modalOpen) return false;
    this.autoBattle = !this.autoBattle;
    this.autoTarget = null;
    this.autoSkillTimer = 0;
    this.emit("autobattle", { active: this.autoBattle });
    this.toast(this.autoBattle ? "Đã bật tự động đánh. Nhân vật sẽ chọn mục tiêu và dùng kỹ năng." : "Đã tắt tự động đánh.", this.autoBattle ? "success" : "info");
    this.refresh();
    return this.autoBattle;
  }

  updateAutoTarget() {
    if (!this.autoBattle) { this.autoTarget = null; return; }
    this.autoTarget = this.enemies
      .filter((enemy) => !enemy.dead && dist(enemy, this.player) <= 420)
      .sort((a, b) => dist(a, this.player) - dist(b, this.player))[0] ?? null;
  }

  autoCombatRange(target) {
    const cls = CLASSES[this.player.classId] ?? CLASSES.sword;
    const base = cls.id === "alchemist" ? 180 : cls.id === "body" ? 42 : 52;
    return base + (target?.radius ?? 0) * 0.5;
  }

  canUseSkill(index) {
    const base = CLASSES[this.player.classId]?.skills[index];
    if (!base || this.player.level < base.unlock) return false;
    const skill = getSkillStats(this.player, base);
    return (this.cooldowns[skill.id] ?? 0) <= 0 && this.player.mp >= skill.mp;
  }

  updateAutoBattle() {
    if (!this.autoBattle || this.modalOpen || this.dead) return;
    const cls = CLASSES[this.player.classId] ?? CLASSES.sword;
    const hpRatio = this.player.hp / this.stats.maxHp;
    if (this.autoSkillTimer <= 0) {
      if (cls.id === "alchemist" && hpRatio < 0.45 && this.canUseSkill(0)) {
        if (this.useSkill(0, { silent: true })) this.autoSkillTimer = 0.3;
        return;
      }
      if (cls.id === "body" && hpRatio < 0.55 && this.player.shield <= 0 && this.canUseSkill(1)) {
        if (this.useSkill(1, { silent: true })) this.autoSkillTimer = 0.3;
        return;
      }
    }
    const target = this.autoTarget;
    if (!target || target.dead || this.autoSkillTimer > 0) return;
    const distance = dist(target, this.player);
    for (const index of [2, 1, 0]) {
      const base = cls.skills[index];
      if (!base || !this.canUseSkill(index)) continue;
      const skill = getSkillStats(this.player, base);
      if (skill.type === "heal" && hpRatio > 0.65) continue;
      if (skill.type === "shield" && hpRatio > 0.75 && !target.boss) continue;
      if (skill.type === "buff" && !target.boss && distance > 180) continue;
      const inRange = skill.type === "projectile" ? distance <= 320
        : skill.type === "dash" ? distance <= 220
          : ["aoe", "drain"].includes(skill.type) ? distance <= skill.radius + target.radius
            : true;
      if (!inRange) continue;
      if (this.useSkill(index, { silent: true, target })) {
        this.autoSkillTimer = 0.22;
        return;
      }
    }
    const basicRange = cls.id === "alchemist" ? 190 : cls.id === "body" ? 47 : 57;
    if (distance <= basicRange + target.radius && this.player.attackCooldown <= 0) {
      this.basicAttack(target);
      this.autoSkillTimer = 0.06;
    }
  }

  updatePlayer(dt) {
    let dx = 0, dy = 0;
    const target = this.autoBattle ? this.autoTarget : null;
    if (target && !target.dead) {
      const distance = dist(target, this.player);
      if (distance > this.autoCombatRange(target)) {
        dx = (target.x - this.player.x) / distance;
        dy = (target.y - this.player.y) / distance;
      }
    } else {
      if (this.keys.KeyA || this.keys.ArrowLeft) dx -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight) dx += 1;
      if (this.keys.KeyW || this.keys.ArrowUp) dy -= 1;
      if (this.keys.KeyS || this.keys.ArrowDown) dy += 1;
    }
    const length = Math.hypot(dx, dy) || 1;
    dx /= length; dy /= length;
    this.player.moving = !!(dx || dy);
    if (this.player.moving) {
      const speed = this.buffStats().speed;
      this.player.direction = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? "up" : "down") : (dx < 0 ? "left" : "right");
      this.moveWithCollision(this.player, dx * speed * dt, dy * speed * dt, 8);
      if (Math.abs(dx) > 0.1) this.player.facing = dx < 0 ? -1 : 1;
    }
  }

  moveWithCollision(entity, dx, dy, radius) {
    const nx = entity.x + dx;
    if (!isBlocked(this.world, nx, entity.y, radius)) entity.x = nx;
    const ny = entity.y + dy;
    if (!isBlocked(this.world, entity.x, ny, radius)) entity.y = ny;
  }

  checkZone() {
    const zone = zoneAt(this.player.x, this.player.y);
    if (zone.id === this.currentZone) return;
    this.currentZone = zone.id;
    if (!this.player.discovered.includes(zone.id)) {
      this.player.discovered.push(zone.id);
      this.unlockCodex(zone.id, true);
      this.toast(`Đã khám phá ${zone.name}.`, "discovery");
      this.spawnFx("magicCircle", this.player.x, this.player.y, { seed: 4 }, 1.5);
    }
    this.emit("zone", { zone });
    this.refresh();
  }

  findOpen(x, y, radius = 12) {
    if (!isBlocked(this.world, x, y, radius)) return { x, y };
    for (let i = 0; i < 24; i++) {
      const a = i * 2.399, d = 18 + i * 3;
      const nx = clamp(x + Math.cos(a) * d, 25, WORLD.width - 25);
      const ny = clamp(y + Math.sin(a) * d, 25, WORLD.height - 25);
      if (!isBlocked(this.world, nx, ny, radius)) return { x: nx, y: ny };
    }
    return { x: 250, y: 285 };
  }

  spawnInitialEnemies() {
    const rng = mulberry32(777 + this.player.level * 13);
    const groups = [
      ["wolf", [[580, 220], [700, 145], [905, 350], [650, 500], [950, 105], [850, 450]]],
      ["shadow", [[580, 650], [900, 650], [650, 820], [950, 900], [850, 700]]],
      ["golem", [[1180, 150], [1500, 250], [1200, 750], [1500, 800], [1300, 350], [1450, 650]]],
    ];
    for (const [type, positions] of groups) {
      for (const [x, y] of positions) {
        const open = this.findOpen(x + (rng() - 0.5) * 25, y + (rng() - 0.5) * 25, ENEMY_TYPES[type].radius);
        this.enemies.push(this.createEnemy(type, open.x, open.y));
      }
    }
    this.enemies.push(this.createEnemy("fireSerpent", 850, 280));
    this.enemies.push(this.createEnemy("shadowBoss", 780, 780));
    this.enemies.push(this.createEnemy("heavenBoss", 1380, 500));
  }

  enemyLevelFor(type) {
    const offset = type.boss ? 5 : type.zone === "valley" ? -3 : type.zone === "swamp" ? 0 : 5;
    return Math.min(MAX_LEVEL, Math.max(type.level, this.player.level + offset));
  }

  createEnemy(typeId, x, y) {
    const type = ENEMY_TYPES[typeId];
    const level = this.enemyLevelFor(type);
    const delta = level - type.level;
    const hp = Math.max(20, Math.round(type.hp * (1 + delta * (type.boss ? 0.12 : 0.18))));
    const open = this.findOpen(x, y, type.radius);
    return {
      id: `${typeId}-${Math.round(x)}-${Math.round(y)}-${Math.random().toString(36).slice(2, 6)}`,
      typeId, kind: type.kind, name: type.name, zone: type.zone, boss: !!type.boss,
      level, x: open.x, y: open.y, homeX: open.x, homeY: open.y,
      hp, maxHp: hp, damage: Math.max(1, Math.round(type.damage * (1 + delta * 0.12))),
      speed: type.speed, xp: Math.max(5, Math.round(type.xp * (1 + delta * 0.15))),
      radius: type.radius, ranged: !!type.ranged, defense: level * 0.4,
      attackCooldown: 0.5 + Math.random(), hitFlash: 0, attackAnim: 0, moving: false, direction: "down", dead: false, respawn: 0,
      engaged: false, aggroUntil: 0, pattern: 0,
    };
  }

  rescaleEnemies() {
    for (const enemy of this.enemies) {
      if (enemy.summoned) continue;
      const type = ENEMY_TYPES[enemy.typeId];
      if (!type) continue;
      const level = this.enemyLevelFor(type);
      if (level === enemy.level) continue;
      const ratio = enemy.dead ? 1 : clamp(enemy.hp / enemy.maxHp, 0, 1);
      const delta = level - type.level;
      enemy.level = level;
      enemy.maxHp = Math.max(20, Math.round(type.hp * (1 + delta * (type.boss ? 0.12 : 0.18))));
      enemy.hp = enemy.dead ? enemy.maxHp : Math.max(1, Math.round(enemy.maxHp * ratio));
      enemy.damage = Math.max(1, Math.round(type.damage * (1 + delta * 0.12)));
      enemy.xp = Math.max(5, Math.round(type.xp * (1 + delta * 0.15)));
      enemy.defense = level * 0.4;
    }
  }

  updateNodes(dt) {
    for (const node of this.nodes) {
      if (node.active) continue;
      node.respawn -= dt;
      if (node.respawn <= 0) node.active = true;
    }
  }

  updateEnemies(dt) {
    for (const e of this.enemies) {
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.attackAnim = Math.max(0, (e.attackAnim ?? 0) - dt);
      e.moving = false;
      e.attackCooldown -= dt;
      if (e.dead) {
        e.respawn -= dt;
        if (e.respawn <= 0) {
          const open = this.findOpen(e.homeX, e.homeY, e.radius);
          e.x = open.x; e.y = open.y; e.hp = e.maxHp; e.dead = false; e.engaged = false; e.attackCooldown = 1;
        }
        continue;
      }
      const d = dist(e, this.player);
      const aggro = e.boss ? 460 : 245;
      if (e.engaged && d > (e.boss ? 650 : 380) && this.time > e.aggroUntil) e.engaged = false;
      if (d < aggro || this.time < e.aggroUntil) e.engaged = true;
      if (!e.engaged) {
        if (Math.hypot(e.x - e.homeX, e.y - e.homeY) > 12) this.moveEnemy(e, e.homeX, e.homeY, dt, 0.45);
        continue;
      }
      if (e.boss) this.updateBoss(e, d, dt);
      else if (e.ranged) this.updateRangedEnemy(e, d, dt);
      else this.updateMeleeEnemy(e, d, dt);
    }
  }

  moveEnemy(e, tx, ty, dt, speedScale = 1) {
    const dx = tx - e.x, dy = ty - e.y, length = Math.hypot(dx, dy) || 1;
    e.moving = true;
    e.direction = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? "up" : "down") : (dx < 0 ? "left" : "right");
    this.moveWithCollision(e, dx / length * e.speed * speedScale * dt, dy / length * e.speed * speedScale * dt, e.radius * 0.65);
  }

  updateMeleeEnemy(e, d, dt) {
    if (d > 32 + e.radius * 0.3) this.moveEnemy(e, this.player.x, this.player.y, dt);
    else if (e.attackCooldown <= 0) {
      e.attackCooldown = 1.25;
      e.attackAnim = 0.35;
      this.damagePlayer(e.damage, e);
      this.addParticles(this.player.x, this.player.y - 15, "#e06b55", 5);
    }
  }

  updateRangedEnemy(e, d, dt) {
    if (d < 95) this.moveEnemy(e, e.x * 2 - this.player.x, e.y * 2 - this.player.y, dt, 0.8);
    else if (d > 190) this.moveEnemy(e, this.player.x, this.player.y, dt, 0.7);
    if (d < 300 && e.attackCooldown <= 0) {
      e.attackCooldown = 2.1;
      e.attackAnim = 0.35;
      this.spawnProjectile({ x: e.x, y: e.y - 22, targetX: this.player.x, targetY: this.player.y - 15, speed: 105, damage: e.damage, owner: "enemy", color: "#c28cff", radius: 5 });
    }
  }

  updateBoss(e, d, dt) {
    if (d > 105) this.moveEnemy(e, this.player.x, this.player.y, dt, 0.8);
    else {
      const side = e.pattern % 2 ? 1 : -1;
      this.moveEnemy(e, e.x + (this.player.y - e.y) * side * 0.01, e.y - (this.player.x - e.x) * side * 0.01, dt, 0.45);
    }
    if (e.attackCooldown > 0 || d > 480) return;
    e.pattern += 1;
    e.attackAnim = 0.35;
    if (e.kind === "fireSerpent") {
      e.attackCooldown = 2.8;
      this.spawnTelegraph(this.player.x, this.player.y, 48, 0.9, "fire", e.damage * 1.1);
      this.spawnProjectile({ x: e.x, y: e.y - 25, targetX: this.player.x, targetY: this.player.y - 15, speed: 115, damage: e.damage * 0.8, owner: "enemy", color: "#ff8a2a", radius: 7, boss: true, type: "fire" });
    } else if (e.kind === "shadowBoss") {
      e.attackCooldown = 3.1;
      this.spawnTelegraph(this.player.x, this.player.y, 66, 1.15, "shadow", e.damage * 1.2);
      if (e.pattern % 3 === 0 && this.enemies.filter((x) => !x.dead && !x.boss).length < 14) {
        const minion = this.createEnemy("shadow", e.x + 55, e.y + 20);
        minion.level = e.level; minion.hp = minion.maxHp = Math.round(e.maxHp * 0.08); minion.damage = Math.round(e.damage * 0.5);
        minion.summoned = true;
        this.enemies.push(minion);
        this.toast("U Minh Cổ Quái triệu hồi quỷ ảnh!", "warning");
      }
    } else {
      e.attackCooldown = 2.45;
      this.spawnTelegraph(this.player.x, this.player.y, 72, 0.85, "heaven", e.damage * 1.15);
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + e.pattern * 0.2;
        this.spawnProjectile({ x: e.x, y: e.y - 28, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, damage: e.damage * 0.65, owner: "enemy", color: "#79d9ff", radius: 5, boss: true });
      }
    }
  }

  spawnTelegraph(x, y, r, delay, type, damage) {
    const colors = { fire: "#ff8a2a", shadow: "#c28cff", heaven: "#79d9ff" };
    this.telegraphs.push({ x, y, r, time: delay, maxTime: delay, type, damage, color: colors[type], dead: false });
  }

  updateTelegraphs(dt) {
    for (const t of this.telegraphs) {
      if (t.dead) continue;
      t.time -= dt;
      if (t.time > 0) continue;
      t.dead = true;
      if (dist(t, this.player) < t.r) this.damagePlayer(t.damage, t);
      if (t.type === "fire") {
        this.spawnFx("fireball", t.x, t.y - 5, { angle: -0.4, seed: 5 }, 1.2);
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * Math.PI * 2;
          this.spawnProjectile({ x: t.x, y: t.y - 8, vx: Math.cos(a) * 75, vy: Math.sin(a) * 75, damage: t.damage * 0.45, owner: "enemy", color: "#ff8a2a", radius: 5, boss: true, type: "fire" });
        }
      } else if (t.type === "shadow") {
        this.spawnFx("shadowFlames", t.x, t.y, { seed: 12 }, 2.4);
        this.spawnFx("shadowTendrils", t.x, t.y, { seed: 8 }, 2.5);
      } else {
        this.spawnFx("magicCircle", t.x, t.y, { seed: 6 }, 2.2);
      }
      this.addParticles(t.x, t.y - 5, t.color, 18);
      this.shake = Math.max(this.shake, 0.35);
    }
    this.telegraphs = this.telegraphs.filter((t) => !t.dead);
  }

  getAim(target = null) {
    let tx, ty;
    const autoTarget = target ?? (this.autoBattle ? this.autoTarget : null);
    if (autoTarget && !autoTarget.dead) {
      tx = autoTarget.x;
      ty = autoTarget.y;
    } else if (this.mouse.active) {
      tx = this.camera.x + this.mouse.x;
      ty = this.camera.y + this.mouse.y;
    } else {
      const near = this.enemies.filter((e) => !e.dead && dist(e, this.player) < 220).sort((a, b) => dist(a, this.player) - dist(b, this.player))[0];
      tx = near?.x ?? this.player.x + 50;
      ty = near?.y ?? this.player.y;
    }
    const angle = Math.atan2(ty - this.player.y, tx - this.player.x);
    return { angle, dx: Math.cos(angle), dy: Math.sin(angle), tx, ty };
  }

  basicAttack(target = null) {
    if (this.mode !== "playing" || this.modalOpen || this.dead || this.player.attackCooldown > 0) return false;
    const cls = CLASSES[this.player.classId];
    const aim = this.getAim(target);
    this.player.facing = aim.dx < 0 ? -1 : 1;
    this.player.direction = Math.abs(aim.dy) > Math.abs(aim.dx) ? (aim.dy < 0 ? "up" : "down") : (aim.dx < 0 ? "left" : "right");
    this.player.attackCooldown = cls.id === "body" ? 0.62 : 0.42;
    this.player.attackAnim = 0.32;
    if (cls.id === "alchemist") {
      this.spawnProjectile({
        x: this.player.x + aim.dx * 15, y: this.player.y - 20 + aim.dy * 15,
        vx: aim.dx * 175, vy: aim.dy * 175, damage: this.buffStats().attack,
        owner: "player", color: cls.color, radius: 4, skill: "basic",
      });
      return true;
    }
    const range = cls.id === "body" ? 47 : 57;
    let hits = 0;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = dist(e, this.player);
      const a = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      if (d < range + e.radius && Math.abs(angleDiff(a, aim.angle)) < 1.25) {
        this.damageEnemy(e, this.buffStats().attack * (cls.id === "body" ? 1.15 : 1), { source: "basic" });
        hits++;
      }
    }
    this.spawnFx("swordSlash", this.player.x, this.player.y - 2, { angle: aim.angle, radius: cls.id === "body" ? 36 : 44, seed: Math.floor(this.time * 10) }, 0.8);
    if (hits) this.shake = Math.max(this.shake, 0.12);
    return true;
  }

  useSkill(index, options = {}) {
    const silent = options.silent ?? false;
    if (this.mode !== "playing" || this.modalOpen || this.dead) return false;
    const cls = CLASSES[this.player.classId] ?? CLASSES.sword;
    const baseSkill = cls.skills[index];
    if (!baseSkill) return false;
    const skill = getSkillStats(this.player, baseSkill);
    if (this.player.level < skill.unlock) {
      if (!silent) this.toast(`${skill.name} mở khóa ở cấp ${skill.unlock}.`, "warning");
      return false;
    }
    if ((this.cooldowns[skill.id] ?? 0) > 0) return false;
    if (this.player.mp < skill.mp) {
      if (!silent) this.toast("Linh lực không đủ.", "warning");
      return false;
    }
    this.player.mp -= skill.mp;
    this.cooldowns[skill.id] = skill.cooldown;
    const aim = this.getAim(options.target ?? null);
    this.player.facing = aim.dx < 0 ? -1 : 1;
    this.player.direction = Math.abs(aim.dy) > Math.abs(aim.dx) ? (aim.dy < 0 ? "up" : "down") : (aim.dx < 0 ? "left" : "right");
    this.player.attackAnim = 0.32;
    const stats = this.buffStats();
    const power = stats.attack * skill.power;
    switch (skill.type) {
      case "projectile": {
        this.spawnProjectile({ x: this.player.x + aim.dx * 15, y: this.player.y - 20 + aim.dy * 15, vx: aim.dx * 190, vy: aim.dy * 190, damage: power, owner: "player", color: cls.color, radius: cls.id === "sword" ? 5 : 7, pierce: cls.id === "sword" ? 2 : 0, skill: skill.id });
        break;
      }
      case "aoe": {
        const targets = this.enemies.filter((e) => !e.dead && dist(e, this.player) <= skill.radius + e.radius);
        for (const e of targets) this.damageEnemy(e, power, { source: skill.id });
        if (skill.id === "sword-rain") {
          for (let i = 0; i < 5; i++) this.spawnFx("swordSlash", this.player.x + Math.cos(i * 1.256) * 45, this.player.y + Math.sin(i * 1.256) * 25, { angle: i * 1.256, radius: 38, seed: i + 2 }, 0.8);
        } else if (skill.id === "shadow-flame" || skill.id === "alchemist-poison") {
          const target = targets.sort((a, b) => dist(a, this.player) - dist(b, this.player))[0] ?? { x: aim.tx, y: aim.ty };
          this.spawnFx("shadowFlames", target.x, target.y, { seed: 12 }, 2.4);
        } else {
          this.spawnFx("magicCircle", this.player.x, this.player.y, { seed: 6 }, 2.2);
          this.addParticles(this.player.x, this.player.y, cls.color, 20);
        }
        this.shake = Math.max(this.shake, 0.28);
        break;
      }
      case "dash": {
        const distance = 95 + (skill.rank - 1) * 8;
        this.moveWithCollision(this.player, aim.dx * distance, aim.dy * distance, 8);
        for (const e of this.enemies) if (!e.dead && dist(e, this.player) < skill.radius + e.radius) this.damageEnemy(e, power, { source: skill.id });
        this.spawnFx("swordSlash", this.player.x, this.player.y - 2, { angle: aim.angle, radius: 62, seed: 9 }, 0.8);
        this.spawnFx("magicCircle", this.player.x, this.player.y, { seed: 6 }, 1.8);
        this.shake = 0.4;
        break;
      }
      case "drain": {
        let healing = 0;
        for (const e of this.enemies) if (!e.dead && dist(e, this.player) < skill.radius + e.radius) {
          const before = e.hp;
          this.damageEnemy(e, power, { source: skill.id });
          healing += Math.max(0, before - Math.max(0, e.hp)) * (0.35 + (skill.rank - 1) * 0.03);
        }
        this.player.hp = Math.min(this.stats.maxHp, this.player.hp + healing);
        this.spawnFx("shadowFlames", this.player.x, this.player.y, { seed: 12 }, 2.4);
        this.addParticles(this.player.x, this.player.y - 15, "#c28cff", 16);
        break;
      }
      case "heal": {
        const amount = this.stats.maxHp * skill.power;
        this.player.hp = Math.min(this.stats.maxHp, this.player.hp + amount);
        this.spawnFx("healingBloom", this.player.x, this.player.y, { seed: 4 }, 3.3);
        this.addFloaters(this.player.x, this.player.y - 42, `+${Math.round(amount)}`, "#75e6a0");
        break;
      }
      case "shield": {
        this.player.shield = 6 + (skill.rank - 1) * 1.5;
        this.spawnFx("magicCircle", this.player.x, this.player.y, { seed: 6 }, 2.2);
        if (!silent) this.toast(`Kim Cang Bảo Thể đã kích hoạt · ${this.player.shield.toFixed(1)} giây.`, "success");
        break;
      }
      case "buff": {
        const duration = 20 + (skill.rank - 1) * 4;
        this.buffs.push({ stat: "attack", multiplier: 1 + skill.power, until: this.time + duration });
        this.spawnFx("healingBloom", this.player.x, this.player.y, { seed: 4 }, 3.3);
        if (!silent) this.toast(`Linh Đan: Tấn công +${Math.round(skill.power * 100)}% trong ${duration} giây.`, "success");
        break;
      }
      default: break;
    }
    this.refresh();
    return true;
  }

  upgradeSkill(skillId) {
    const cls = CLASSES[this.player.classId] ?? CLASSES.sword;
    const baseSkill = cls.skills.find((skill) => skill.id === skillId);
    if (!baseSkill) return false;
    if (this.player.level < baseSkill.unlock) {
      this.toast(`${baseSkill.name} mở khóa ở cấp ${baseSkill.unlock}.`, "warning");
      return false;
    }
    const rank = getSkillRank(this.player, baseSkill);
    if (rank >= SKILL_MAX_RANK) {
      this.toast(`${baseSkill.name} đã đạt bậc tối đa.`, "info");
      return false;
    }
    const cost = skillUpgradeCost(rank);
    const points = Math.max(0, Math.floor(Number(this.player.skillPoints) || 0));
    if (points < cost) {
      this.toast(`Cần ${cost} điểm kỹ năng để nâng ${baseSkill.name}.`, "warning");
      return false;
    }
    this.player.skillPoints = points - cost;
    this.player.skillRanks ??= {};
    this.player.skillRanks[skillId] = rank + 1;
    this.spawnFx("magicCircle", this.player.x, this.player.y, { seed: 6 }, 1.8);
    this.addParticles(this.player.x, this.player.y - 20, cls.color, 18);
    this.toast(`${baseSkill.name} đã lên bậc ${rank + 1}.`, "success");
    this.refresh();
    return true;
  }

  usePill(id) {
    // Pills can also be used from the recipe panel while the world is paused.
    if (this.mode !== "playing" || this.dead) return;
    if (!this.player.pills[id]) {
      this.toast(`Chưa có ${PILLS[id]?.name ?? "đan dược"}.`, "warning");
      return;
    }
    const stats = this.stats;
    if (id === "heal") this.player.hp = Math.min(stats.maxHp, this.player.hp + stats.maxHp * 0.4);
    if (id === "mana") this.player.mp = Math.min(stats.maxMp, this.player.mp + stats.maxMp * 0.5);
    if (id === "great") { this.player.hp = stats.maxHp; this.player.mp = stats.maxMp; }
    if (id === "defense") this.buffs.push({ stat: "defense", multiplier: 1.5, until: this.time + 20 });
    if (id === "attack") this.buffs.push({ stat: "attack", multiplier: 1.35, until: this.time + 20 });
    this.player.pills[id] -= 1;
    this.spawnFx("healingBloom", this.player.x, this.player.y, { seed: 4 }, 3.3);
    this.toast(`Đã dùng ${PILLS[id].name}.`, "success");
    this.refresh();
  }

  spawnProjectile(options) {
    const p = {
      x: options.x, y: options.y, vx: options.vx ?? 0, vy: options.vy ?? 0,
      damage: options.damage, owner: options.owner, color: options.color ?? "#68d8ff",
      radius: options.radius ?? 5, boss: !!options.boss, pierce: options.pierce ?? 0,
      skill: options.skill, type: options.type ?? "spirit", life: 4, dead: false, hitIds: new Set(),
    };
    if (!p.vx && !p.vy) {
      const dx = options.targetX - p.x, dy = options.targetY - p.y, length = Math.hypot(dx, dy) || 1;
      p.vx = dx / length * options.speed;
      p.vy = dy / length * options.speed;
    }
    this.projectiles.push(p);
    if (p.type === "fire") {
      const effect = this.spawnFx("fireball", p.x, p.y, { seed: Math.floor(p.x + p.y) }, null, p);
      effect.angle = () => Math.atan2(p.vy, p.vx);
      p.fxEffect = effect;
    }
    return p;
  }

  updateProjectiles(dt) {
    for (const p of this.projectiles) {
      if (p.dead) continue;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0 || p.x < 0 || p.y < 0 || p.x > WORLD.width || p.y > WORLD.height) { p.dead = true; continue; }
      if (p.owner === "player") {
        for (const e of this.enemies) {
          if (e.dead || p.hitIds.has(e.id) || dist(p, e) > p.radius + e.radius) continue;
          p.hitIds.add(e.id);
          this.damageEnemy(e, p.damage, { source: p.skill ?? "projectile" });
          this.addParticles(p.x, p.y, p.color, 8);
          if (p.pierce > 0) p.pierce -= 1;
          else { p.dead = true; break; }
        }
      } else if (dist(p, this.player) < p.radius + 10) {
        this.damagePlayer(p.damage, p);
        this.addParticles(p.x, p.y, p.color, 8);
        p.dead = true;
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
  }

  spawnFx(type, x, y, options = {}, ttl = 1, target = null) {
    // Effect timing stays in the game loop; the renderer only displays an
    // existing PNG/sprite sheet selected by this type.
    const effect = { type, x, y, options, ttl, age: 0, dead: false, stopped: false, target, angle: options.angle };
    this.effects.push(effect);
    return effect;
  }

  updateEffects(dt) {
    for (const effect of this.effects) {
      if (effect.dead) continue;
      if (effect.target?.dead || effect.target?.removed) effect.stopped = true;
      effect.age += dt;
      if (effect.stopped || (effect.ttl != null && effect.age >= effect.ttl)) effect.dead = true;
    }
    this.effects = this.effects.filter((e) => !e.dead);
  }

  damageEnemy(enemy, raw, options = {}) {
    if (enemy.dead) return;
    const stats = this.buffStats();
    const crit = Math.random() < stats.crit;
    const damage = Math.max(1, Math.round(raw * (crit ? 1.8 : 1) - enemy.defense * 0.25));
    enemy.hp -= damage;
    enemy.hitFlash = 0.13;
    enemy.engaged = true;
    enemy.aggroUntil = this.time + 6;
    this.addFloaters(enemy.x, enemy.y - enemy.radius - 24, `${damage}${crit ? "!" : ""}`, crit ? "#ffd36a" : "#f4e7c3");
    this.addParticles(enemy.x, enemy.y - enemy.radius, crit ? "#ffd36a" : "#e8f1ff", crit ? 12 : 6);
    if (enemy.hp <= 0) this.killEnemy(enemy);
  }

  damagePlayer(raw, source) {
    if (this.dead || this.player.invuln > 0) return;
    const stats = this.buffStats();
    let damage = Math.max(1, Math.round(raw - stats.defense * 0.35));
    if (this.player.shield > 0) damage = Math.max(1, Math.round(damage * 0.35));
    this.player.hp -= damage;
    this.player.invuln = 0.45;
    this.shake = Math.max(this.shake, 0.28);
    this.addFloaters(this.player.x, this.player.y - 43, `-${damage}`, "#ff8a7a");
    this.addParticles(this.player.x, this.player.y - 16, "#e06b55", 8);
    if (this.player.hp <= 0) this.die();
    this.refresh();
  }

  killEnemy(enemy) {
    if (enemy.dead) return;
    enemy.dead = true;
    enemy.hp = 0;
    enemy.respawn = enemy.boss ? 45 : 22;
    this.player.kills += 1;
    this.player.xp += enemy.xp;
    this.player.gold += Math.round(3 + enemy.level * 1.5) * (enemy.boss ? 8 : 1);
    this.player.spiritStones += enemy.boss ? 2 + Math.floor(enemy.level / 20) : Math.random() < 0.18 ? 1 : 0;
    if (enemy.boss) {
      this.player.bossKills += 1;
      this.player.bossKillsByType ??= {};
      this.player.bossKillsByType[enemy.kind] = (this.player.bossKillsByType[enemy.kind] ?? 0) + 1;
      this.unlockCodex(enemy.kind, true);
      this.unlockCodex(enemy.zone, true);
      this.toast(`Đã đánh bại ${enemy.name}!`, "boss");
      this.spawnFx("magicCircle", enemy.x, enemy.y, { seed: 6 }, 3.9);
      this.spawnLoot(enemy, true);
      this.spawnLoot(enemy, true);
      this.player.pills.heal = (this.player.pills.heal ?? 0) + 1;
    } else {
      if (Math.random() < 0.14) this.spawnLoot(enemy, false);
      if (Math.random() < 0.07) this.spawnLoot(enemy, false, "pill");
    }
    this.dropIngredient(enemy);
    this.addParticles(enemy.x, enemy.y - enemy.radius, enemy.boss ? "#ffd36a" : "#b8f1ff", enemy.boss ? 35 : 14);
    this.checkLevelUp();
    this.completeStoryChapterForBoss(enemy.kind);
    this.checkQuests();
    this.refresh();
  }

  dropIngredient(enemy) {
    const table = enemy.zone === "valley"
      ? [["ling_thao", 0.38], ["tu_linh_qua", 0.12]]
      : enemy.zone === "swamp"
        ? [["u_minh_hoa", 0.42], ["ling_thao", 0.18]]
        : [["thach_tinh", 0.36], ["thien_dia_hoa", 0.1]];
    for (const [id, chance] of table) {
      if (Math.random() < (enemy.boss ? 1 : chance)) {
        this.player.ingredients[id] = (this.player.ingredients[id] ?? 0) + (enemy.boss ? 2 : 1);
        this.addFloaters(enemy.x + 12, enemy.y - 35, `+${INGREDIENTS[id].name}`, INGREDIENTS[id].color);
      }
    }
  }

  spawnLoot(enemy, guaranteed = false, forcedKind = null) {
    const kind = forcedKind ?? (guaranteed ? "item" : Math.random() < 0.82 ? "item" : "pill");
    let loot;
    if (kind === "item" || (kind !== "pill" && guaranteed)) {
      const quality = rollQuality(enemy.level, Math.random, enemy.boss);
      const item = makeItem(Math.min(MAX_LEVEL, enemy.level + (enemy.boss ? 2 : 0)), quality, null);
      loot = { id: `loot-${Math.random()}`, x: enemy.x + (Math.random() - 0.5) * 30, y: enemy.y + (Math.random() - 0.5) * 20, item, kind: "item", life: 60, dead: false };
    } else {
      const pill = Math.random() < 0.6 ? "heal" : "mana";
      loot = { id: `loot-${Math.random()}`, x: enemy.x + (Math.random() - 0.5) * 30, y: enemy.y + (Math.random() - 0.5) * 20, pill, kind: "pill", life: 60, dead: false };
    }
    this.loots.push(loot);
    const effect = this.spawnFx(loot.kind === "pill" ? "iceCrystal" : "crystalShard", loot.x, loot.y, { seed: Math.floor(loot.x + loot.y) }, null, loot);
    loot.fxEffect = effect;
  }

  updateLoots(dt) {
    for (const loot of this.loots) {
      if (loot.dead) continue;
      loot.life -= dt;
      if (loot.life <= 0) { loot.dead = true; continue; }
      if (dist(loot, this.player) > 23) continue;
      if (loot.kind === "item") {
        if (this.player.inventory.length >= 30) continue;
        this.player.inventory.push(loot.item);
        this.toast(`Nhặt được ${loot.item.name} · Cấp ${loot.item.level}`, "loot");
      } else {
        this.player.pills[loot.pill] = (this.player.pills[loot.pill] ?? 0) + 1;
        this.toast(`Nhặt được ${PILLS[loot.pill].name}.`, "loot");
      }
      loot.dead = true;
      this.refresh();
    }
    this.loots = this.loots.filter((l) => !l.dead);
  }

  addParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, speed = 20 + Math.random() * 65;
      const life = 0.25 + Math.random() * 0.45;
      this.particles.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 20, life, maxLife: life, color, size: Math.random() > 0.7 ? 2 : 1 });
    }
  }

  addFloaters(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) { f.life -= dt; f.y -= 22 * dt; }
    this.floaters = this.floaters.filter((f) => f.life > 0);
  }

  checkLevelUp() {
    let leveled = false;
    while (this.player.level < MAX_LEVEL && this.player.xp >= xpForLevel(this.player.level)) {
      this.player.xp -= xpForLevel(this.player.level);
      this.player.level += 1;
      this.player.skillPoints = (this.player.skillPoints ?? 0) + 1;
      leveled = true;
    }
    if (this.player.level >= MAX_LEVEL) this.player.xp = 0;
    if (!leveled) return;
    this.rescaleEnemies();
    this.refreshStats();
    this.player.hp = this.stats.maxHp;
    this.player.mp = this.stats.maxMp;
    this.spawnFx("magicCircle", this.player.x, this.player.y, { seed: 6 }, 3.9);
    this.addParticles(this.player.x, this.player.y - 20, CLASSES[this.player.classId].color, 30);
    this.toast(`Đột phá! Đạt cấp ${this.player.level} · ${cultivationFor(this.player.level)}`, "level");
    this.emit("levelup", { level: this.player.level, stage: cultivationFor(this.player.level) });
    this.checkQuests();
  }

  questProgress(quest) {
    if (quest.id === "first-blood") return this.player.kills;
    if (quest.id === "valley-boss") return this.player.bossKillsByType?.fireSerpent ?? 0;
    if (quest.id === "herbalist") return this.player.herbs;
    if (quest.id.startsWith("level-")) return this.player.level;
    return 0;
  }

  checkQuests() {
    for (const quest of QUESTS) {
      if (this.player.questsCompleted.includes(quest.id) || this.questProgress(quest) < quest.target) continue;
      this.player.questsCompleted.push(quest.id);
      const reward = quest.reward;
      if (reward.gold) this.player.gold += reward.gold;
      for (const [id, count] of Object.entries(reward.ingredients ?? {})) this.player.ingredients[id] = (this.player.ingredients[id] ?? 0) + count;
      for (const [id, count] of Object.entries(reward.pills ?? {})) this.player.pills[id] = (this.player.pills[id] ?? 0) + count;
      if (reward.itemLevel) {
        const item = makeItem(reward.itemLevel, reward.itemQuality ?? "mystic", null);
        if (this.player.inventory.length < 30) this.player.inventory.push(item);
        else this.spawnLoot(this.player, true);
      }
      this.toast(`Hoàn thành: ${quest.name} · Phần thưởng đã nhận!`, "quest");
      this.emit("quest", { quest });
    }
  }

  nearestInteraction() {
    if (this.dead) return null;
    let best = null, bestDistance = 34;
    for (const node of this.nodes) {
      if (!node.active) continue;
      const d = dist(node, this.player);
      if (d < bestDistance) { best = { type: "node", value: node, label: `Thu hái ${INGREDIENTS[node.ingredient].name}` }; bestDistance = d; }
    }
    for (const npc of this.world.npcs) {
      const d = dist(npc, this.player);
      if (d < bestDistance) { best = { type: npc.type, value: npc, label: npc.type === "furnace" ? "Mở luyện đan lô" : `Trò chuyện với ${npc.name}` }; bestDistance = d; }
    }
    return best;
  }

  interact() {
    const interaction = this.nearestInteraction();
    if (!interaction) {
      this.toast("Không có vật phẩm hoặc NPC gần đây.", "info");
      return;
    }
    if (interaction.type === "node") {
      const node = interaction.value;
      node.active = false;
      node.respawn = 35;
      this.player.ingredients[node.ingredient] = (this.player.ingredients[node.ingredient] ?? 0) + 1;
      if (node.ingredient === "ling_thao") this.player.herbs += 1;
      this.addParticles(node.x, node.y - 15, INGREDIENTS[node.ingredient].color, 12);
      this.addFloaters(node.x, node.y - 30, `+1 ${INGREDIENTS[node.ingredient].name}`, INGREDIENTS[node.ingredient].color);
      this.toast(`Đã thu hái ${INGREDIENTS[node.ingredient].name}.`, "success");
      this.checkQuests();
      this.refresh();
      return;
    }
    if (interaction.type === "furnace") this.emit("open-modal", { modal: "recipes" });
    if (interaction.type === "npc") {
      const dialogue = this.getDialogue(interaction.value.id);
      if (dialogue) {
        this.emit("dialogue", dialogue);
        this.refresh();
      } else {
        this.toast(`${interaction.value.name} chưa có lời thoại.`, "info");
      }
    }
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    this.player.hp = 0;
    this.keys = {};
    this.autoBattle = false;
    this.autoTarget = null;
    this.autoSkillTimer = 0;
    this.emit("death");
  }

  respawn() {
    const town = ZONES[0].center;
    const open = this.findOpen(town.x, town.y + 65, 8);
    this.player.x = open.x; this.player.y = open.y;
    this.player.hp = this.stats.maxHp;
    this.player.mp = this.stats.maxMp;
    this.player.invuln = 2;
    this.dead = false;
    this.currentZone = "town";
    this.projectiles = [];
    this.telegraphs = [];
    this.autoTarget = null;
    this.autoSkillTimer = 0;
    this.updateCamera(1, true);
    this.toast("Đã hồi sinh tại Thanh Vân Sơn Môn.", "success");
    this.refresh();
  }

  fastTravel(zoneId) {
    const zone = ZONES.find((z) => z.id === zoneId);
    if (!zone || !this.player.discovered.includes(zoneId)) return false;
    const open = this.findOpen(zone.center.x, zone.center.y + 65, 8);
    this.player.x = open.x; this.player.y = open.y;
    this.currentZone = zone.id;
    this.projectiles = [];
    this.telegraphs = [];
    this.autoTarget = null;
    this.autoSkillTimer = 0;
    this.updateCamera(1, true);
    this.toast(`Đã di chuyển đến ${zone.name}.`, "success");
    this.refresh();
    return true;
  }

  craftRecipe(id) {
    const recipe = RECIPES.find((r) => r.id === id);
    if (!recipe) return false;
    if (this.player.level < recipe.unlock) {
      this.toast(`Công thức ${recipe.name} mở khóa ở cấp ${recipe.unlock}.`, "warning");
      return false;
    }
    for (const [ingredient, count] of Object.entries(recipe.ingredients)) {
      if ((this.player.ingredients[ingredient] ?? 0) < count) {
        this.toast(`Thiếu ${INGREDIENTS[ingredient].name}.`, "warning");
        return false;
      }
    }
    for (const [ingredient, count] of Object.entries(recipe.ingredients)) this.player.ingredients[ingredient] -= count;
    this.player.pills[recipe.pill] = (this.player.pills[recipe.pill] ?? 0) + 1;
    this.spawnFx("healingBloom", this.player.x, this.player.y, { seed: 4 }, 3.3);
    this.toast(`Đã luyện thành công ${recipe.name}.`, "success");
    this.refresh();
    return true;
  }

  equipItem(id) {
    const index = this.player.inventory.findIndex((item) => item.id === id);
    if (index < 0) return false;
    const item = this.player.inventory[index];
    if (this.player.level < item.level) {
      this.toast(`Cần đạt cấp ${item.level} để dùng ${item.name}.`, "warning");
      return false;
    }
    const old = this.player.equipment[item.slot] ?? null;
    this.player.inventory.splice(index, 1);
    if (old) this.player.inventory.push(old);
    this.player.equipment[item.slot] = item;
    this.refreshStats();
    this.toast(`Đã trang bị ${item.name}.`, "success");
    this.refresh();
    return true;
  }

  sellItem(id) {
    const index = this.player.inventory.findIndex((item) => item.id === id);
    if (index < 0) return false;
    const [item] = this.player.inventory.splice(index, 1);
    this.player.gold += item.value;
    this.toast(`Đã bán ${item.name} · +${item.value} vàng.`, "success");
    this.refresh();
    return true;
  }

  unequipItem(slot) {
    const item = this.player.equipment[slot];
    if (!item) return false;
    if (this.player.inventory.length >= 30) {
      this.toast("Kho đồ đã đầy.", "warning");
      return false;
    }
    this.player.inventory.push(item);
    this.player.equipment[slot] = null;
    this.refreshStats();
    this.toast(`Đã tháo ${item.name}.`, "info");
    this.refresh();
    return true;
  }

  getNearbyBoss() {
    return this.enemies.filter((e) => e.boss && !e.dead && dist(e, this.player) < 480).sort((a, b) => dist(a, this.player) - dist(b, this.player))[0] ?? null;
  }
}
