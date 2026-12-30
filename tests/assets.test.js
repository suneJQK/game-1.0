import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CLASS_ART, ENEMY_ART, ENVIRONMENT_ART, itemArtUrl, pillArtUrl,
} from "../src/assets.js";

function assertLocalImage(source) {
  assert.ok(source, "asset URL should exist");
  assert.ok(existsSync(fileURLToPath(source)), `missing local image: ${source}`);
}

test("all character, enemy and scenery sprite sheets are bundled locally", () => {
  for (const art of Object.values(CLASS_ART)) Object.values(art).forEach(assertLocalImage);
  for (const art of Object.values(ENEMY_ART)) assertLocalImage(art.url);
  for (const art of Object.values(ENVIRONMENT_ART)) assertLocalImage(art.url);
});

test("every equipment quality and pill has a pixel icon", () => {
  for (const slot of ["weapon", "armor", "talisman", "ring"]) {
    for (const quality of ["common", "spirit", "mystic", "primordial", "heaven"]) {
      assertLocalImage(itemArtUrl({ slot, quality }));
    }
  }
  for (const id of ["heal", "mana", "defense", "attack", "great"]) assertLocalImage(pillArtUrl(id));
});
