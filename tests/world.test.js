import test from "node:test";
import assert from "node:assert/strict";
import { generateWorld, terrainTileFor, terrainZoneAt } from "../src/world.js";

test("world keeps class metadata while assigning dedicated NPC art IDs", () => {
  const world = generateWorld();
  const expected = {
    elder: ["elder", "elder"],
    "valley-guide": ["alchemist", "valley-guide"],
    "swamp-guide": ["shadow", "swamp-guide"],
    "peak-guide": ["body", "peak-guide"],
  };
  for (const [id, [spriteClass, npcId]] of Object.entries(expected)) {
    const npc = world.npcs.find((item) => item.id === id);
    assert.ok(npc, `${id}: missing NPC`);
    assert.equal(npc.spriteClass, spriteClass);
    assert.equal(npc.npcId, npcId);
  }
});

test("biome scenery includes the new pack props and the plaza uses secondary tiles", () => {
  const world = generateWorld();
  const kinds = new Set(world.scenery.map((item) => item.kind));
  for (const kind of ["treeBig", "mushroom", "willow", "snowPine"]) {
    assert.ok(kinds.has(kind), `${kind}: missing scenery variant`);
  }
  assert.equal(terrainTileFor(world, 250, 245).row, 3);
  assert.equal(terrainZoneAt(400, 450).id, "valley");
  assert.equal(terrainZoneAt(400, 700).id, "swamp");
  assert.equal(terrainZoneAt(1680, 500).id, "peak");
  assert.equal(terrainZoneAt(600, 1008).id, "swamp");
});
