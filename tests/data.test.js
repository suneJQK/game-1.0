import test from "node:test";
import assert from "node:assert/strict";
import {
  CLASSES, MAX_LEVEL, RECIPES, createPlayer, getStats, makeItem, xpForLevel,
  getSkillRank, getSkillStats, skillUpgradeCost, SKILL_MAX_RANK,
} from "../src/data.js";

test("all four cultivation classes have three unlockable skills", () => {
  assert.deepEqual(Object.keys(CLASSES), ["sword", "shadow", "body", "alchemist"]);
  for (const cls of Object.values(CLASSES)) {
    assert.equal(cls.skills.length, 3);
    assert.equal(cls.skills[0].unlock, 1);
    assert.ok(cls.skills.every((skill) => skill.cooldown > 0 && skill.mp > 0));
  }
});

test("equipment is generated up to level 200 with quality scaling", () => {
  const common = makeItem(200, "common", "weapon", () => 0.5);
  const heavenly = makeItem(200, "heaven", "weapon", () => 0.5);
  assert.equal(common.level, MAX_LEVEL);
  assert.equal(heavenly.quality, "heaven");
  assert.ok(heavenly.stats.attack > common.stats.attack);
  assert.ok(heavenly.value > common.value);
});

test("XP curve is monotonic and player stats include equipment", () => {
  assert.ok(xpForLevel(2) > xpForLevel(1));
  assert.ok(xpForLevel(200) > xpForLevel(199));
  const player = createPlayer("body");
  const base = getStats(player);
  player.equipment.weapon.stats.attack += 10;
  assert.ok(getStats(player).attack > base.attack);
});

test("recipe book contains the requested alchemy loop", () => {
  assert.ok(RECIPES.length >= 5);
  assert.ok(RECIPES.every((recipe) => Object.keys(recipe.ingredients).length > 0));
});

test("skill ranks improve stats and remain capped at rank V", () => {
  const player = createPlayer("sword");
  const skill = CLASSES.sword.skills[0];
  assert.equal(player.skillPoints, 1);
  assert.equal(getSkillRank(player, skill), 1);
  player.skillRanks[skill.id] = 3;
  const ranked = getSkillStats(player, skill);
  assert.ok(ranked.power > skill.power);
  assert.ok(ranked.cooldown < skill.cooldown);
  assert.ok(ranked.mp < skill.mp);
  assert.equal(skillUpgradeCost(1), 1);
  assert.equal(skillUpgradeCost(4), 4);
  player.skillRanks[skill.id] = 99;
  assert.equal(getSkillRank(player, skill), SKILL_MAX_RANK);
});
