import test from "node:test";
import assert from "node:assert/strict";
import {
  STORY_CHAPTERS, ENDINGS, CODEX_ENTRIES, createStoryState,
  getStoryActStatus, normalizeStoryState,
} from "../src/story.js";

test("story has three sequential boss chapters and a final choice", () => {
  assert.equal(STORY_CHAPTERS.length, 4);
  assert.deepEqual(STORY_CHAPTERS.filter((chapter) => chapter.bossKind).map((chapter) => chapter.bossKind), ["fireSerpent", "shadowBoss", "heavenBoss"]);
  assert.equal(STORY_CHAPTERS.at(-1).bossKind, null);
  assert.equal(ENDINGS.length, 2);
  assert.ok(CODEX_ENTRIES.some((entry) => entry.id === "chan-kinh"));
});

test("old saves migrate sequentially without skipping a chapter", () => {
  const migrated = normalizeStoryState(undefined, { fireSerpent: 1, heavenBoss: 1 });
  assert.equal(migrated.chapter, 2);
  assert.deepEqual(migrated.completed, ["chapter-1"]);
  const completed = normalizeStoryState({ completed: ["chapter-1", "chapter-2", "chapter-3"] }, {});
  assert.equal(completed.chapter, 4);
  assert.equal(getStoryActStatus(completed, STORY_CHAPTERS[3]), "current");
});

test("ending is only valid after all three boss chapters", () => {
  const invalid = normalizeStoryState({ chapter: 4, ending: "balance", completed: [] }, {});
  assert.equal(invalid.ending, null);
  assert.equal(invalid.chapter, 1);
  const valid = normalizeStoryState({ completed: ["chapter-1", "chapter-2", "chapter-3"], ending: "balance" }, {});
  assert.equal(valid.ending, "balance");
  assert.equal(getStoryActStatus(valid, STORY_CHAPTERS[3]), "completed");
  assert.deepEqual(createStoryState(), { chapter: 1, completed: [], ending: null, flags: {} });
});
