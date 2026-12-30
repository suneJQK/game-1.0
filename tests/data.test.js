import test from "node:test";
import assert from "node:assert/strict";
import {
  CLASSES, MAX_LEVEL, RECIPES, createPlayer, getStats, makeItem, xpForLevel,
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
