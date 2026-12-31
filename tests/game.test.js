import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/game.js";
import { CLASSES, createPlayer, getStats } from "../src/data.js";
import { STORY_CHAPTERS, ENDINGS } from "../src/story.js";

function autoGame(classId = "sword") {
  const game = Object.create(Game.prototype);
  const player = createPlayer(classId);
  player.level = 20;
  player.x = 250;
  player.y = 285;
  const stats = getStats(player);
  player.hp = stats.maxHp;
  player.mp = stats.maxMp;
  player.attackCooldown = 0;
  player.shield = 0;
  Object.assign(game, {
    player, stats, enemies: [], cooldowns: {}, keys: {}, buffs: [],
    autoBattle: true, autoTarget: null, autoSkillTimer: 0,
    modalOpen: false, dead: false, time: 0,
    usedSkills: [], basicHits: 0,
    toast() {}, refresh() {}, spawnFx() {}, addParticles() {},
    moveWithCollision(entity, dx, dy) { entity.x += dx; entity.y += dy; },
    useSkill(index) { this.usedSkills.push(index); return true; },
    basicAttack() { this.basicHits += 1; },
  });
  return game;
}

function targetAt(x, y = 285, extra = {}) {
  return { x, y, radius: 12, dead: false, hp: 100, maxHp: 100, ...extra };
}

test("auto target selects the nearest living enemy in range", () => {
  const game = autoGame();
  const near = targetAt(330);
  const far = targetAt(500);
  const dead = targetAt(270, 285, { dead: true });
  game.enemies = [far, dead, near];
  game.updateAutoTarget();
  assert.equal(game.autoTarget, near);
  game.autoBattle = false;
  game.updateAutoTarget();
  assert.equal(game.autoTarget, null);
});

test("auto battle approaches and uses a class skill", () => {
  for (const classId of Object.keys(CLASSES)) {
    const game = autoGame(classId);
    const distance = classId === "body" ? 60 : classId === "alchemist" ? 187 : 100;
    const target = targetAt(250 + distance);
    game.enemies = [target];
    game.updateAutoTarget();
    game.updatePlayer(0.1);
    assert.ok(game.player.x > 250, `${classId} did not approach`);
    game.updateAutoBattle();
    assert.equal(game.usedSkills.length, 1, `${classId} did not use a skill`);
    assert.equal(game.basicHits, 0);
    game.toggleAutoBattle();
    assert.equal(game.autoBattle, false);
  }
});

test("auto battle can basic attack when skills are cooling down", () => {
  const game = autoGame();
  const target = targetAt(300);
  game.enemies = [target];
  game.updateAutoTarget();
  for (const skill of CLASSES.sword.skills) game.cooldowns[skill.id] = 99;
  game.updateAutoBattle();
  assert.equal(game.basicHits, 1);
  assert.equal(game.usedSkills.length, 0);
});

test("auto battle pauses while dead or in a modal", () => {
  const game = autoGame();
  game.enemies = [targetAt(300)];
  game.updateAutoTarget();
  game.dead = true;
  game.updateAutoBattle();
  assert.equal(game.usedSkills.length, 0);
  game.dead = false;
  game.modalOpen = true;
  game.updateAutoBattle();
  assert.equal(game.usedSkills.length, 0);
});

test("skill upgrades spend points and survive save/load", () => {
  const game = autoGame();
  game.player.skillPoints = 5;
  assert.equal(game.upgradeSkill("sword-fly"), true);
  assert.equal(game.player.skillRanks["sword-fly"], 2);
  assert.equal(game.player.skillPoints, 4);
  const saved = Game.prototype.serialize.call(game);
  const restored = Object.create(Game.prototype);
  Object.assign(restored, {
    resetEntities() {}, updateCamera() {}, emit() {}, refresh() {},
  });
  restored.start("sword", saved.player);
  assert.equal(restored.player.skillRanks["sword-fly"], 2);
  assert.equal(restored.player.skillPoints, 4);
  restored.player.skillRanks["sword-fly"] = 5;
  assert.equal(restored.upgradeSkill("sword-fly"), false);
  assert.equal(restored.player.skillPoints, 4);
});

test("story chapters advance in order and endings persist", () => {
  const game = autoGame();
  game.player.bossKillsByType = {};
  const startingGold = game.player.gold;
  for (const chapter of STORY_CHAPTERS.filter((item) => item.bossKind)) {
    assert.equal(game.completeStoryChapterForBoss(chapter.bossKind), true);
    assert.ok(game.getStoryState().completed.includes(chapter.id));
  }
  assert.equal(game.getStoryState().chapter, 4);
  assert.ok(game.player.gold > startingGold);
  assert.equal(game.completeStoryChapterForBoss("fireSerpent"), false);
  const saved = Game.prototype.serialize.call(game);
  const restored = Object.create(Game.prototype);
  Object.assign(restored, { resetEntities() {}, updateCamera() {}, emit() {}, refresh() {} });
  restored.start("sword", saved.player);
  assert.equal(restored.getStoryState().chapter, 4);
  const ending = ENDINGS[0];
  assert.equal(restored.chooseEnding(ending.id), true);
  assert.equal(restored.getStoryState().ending, ending.id);
  assert.equal(restored.chooseEnding(ENDINGS[1].id), false);
  const finalSave = Game.prototype.serialize.call(restored);
  assert.equal(finalSave.player.story.ending, ending.id);
});

test("story catches up when later bosses were defeated out of order", () => {
  const game = autoGame();
  game.player.bossKillsByType = { shadowBoss: 1, heavenBoss: 1 };
  assert.equal(game.completeStoryChapterForBoss("shadowBoss"), false);
  game.player.bossKillsByType.fireSerpent = 1;
  assert.equal(game.completeStoryChapterForBoss("fireSerpent"), true);
  assert.equal(game.getStoryState().chapter, 4);
  assert.deepEqual(game.getStoryState().completed, ["chapter-1", "chapter-2", "chapter-3"]);
});

test("elder dialogue introduces the current chapter and offers final choices", () => {
  const game = autoGame();
  const first = game.getDialogue("elder");
  assert.equal(first.name, "Thanh Vân Cổ");
  assert.ok(first.lines.length > 0);
  assert.equal(first.choices.length, 0);
  for (const chapter of STORY_CHAPTERS.filter((item) => item.bossKind)) {
    game.completeStoryChapterForBoss(chapter.bossKind);
  }
  const finale = game.getDialogue("elder");
  assert.equal(finale.choices.length, ENDINGS.length);
  assert.deepEqual(finale.choices.map((choice) => choice.id), ENDINGS.map((ending) => ending.id));
});
