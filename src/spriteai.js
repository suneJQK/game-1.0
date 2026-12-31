// SpriteAI CC0 clips used by the four approved player classes.
// Coordinates and frame ranges come from the adjacent .aseprite.json files.
// Each source tag occupies one horizontal row; count is derived from from/to.
const clip = (tag, from, to, x, y, w, h, duration, flip = false) => ({
  tag, from, to, x, y, w, h, count: to - from + 1, fps: 1000 / duration, flip,
});
const still = (tag, index, x, y, w, h, duration, flip = false) =>
  clip(tag, index, index, x, y, w, h, duration, flip);
const mirror = (source) => ({ ...source, flip: !source.flip });
const directions = (down, up, right, left) => ({ down, up, right, left });
// Some kits only provide an east-facing combat clip. Reuse it vertically and
// mirror it for west; the slash effect still communicates the aim.
const eastWest = (source) => directions(source, source, source, mirror(source));

const kestrelWalk = directions(
  clip("walk_s", 0, 7, 0, 0, 64, 64, 100),
  clip("walk_n", 16, 23, 0, 128, 64, 64, 100),
  clip("walk_e", 8, 15, 0, 64, 64, 64, 100),
  clip("walk_w", 24, 31, 0, 192, 64, 64, 100),
);
const kestrelIdle = directions(
  clip("idle_s", 32, 37, 0, 256, 64, 64, 160),
  // No idle_n tag: use the first back-facing walk pose as a still.
  still("walk_n", 16, 0, 128, 64, 64, 100),
  clip("idle_e", 38, 43, 0, 320, 64, 64, 160),
  mirror(clip("idle_e", 38, 43, 0, 320, 64, 64, 160)),
);
const kestrelAttack = eastWest(
  clip("slash-the-training-post_e", 44, 52, 0, 384, 64, 64, 80),
);

const candyWalk = directions(
  clip("walk_s", 32, 39, 0, 256, 64, 64, 120),
  clip("walk_n", 48, 55, 0, 384, 64, 64, 120),
  clip("walk_e", 40, 47, 0, 320, 64, 64, 120),
  clip("walk_w", 56, 63, 0, 448, 64, 64, 120),
);
const candyIdleEast = clip("idle_e", 0, 5, 0, 0, 64, 64, 120);
const candyIdle = directions(
  // Only idle_e exists; use the first front/back walk pose for vertical idle.
  still("walk_s", 32, 0, 256, 64, 64, 120),
  still("walk_n", 48, 0, 384, 64, 64, 120),
  candyIdleEast,
  mirror(candyIdleEast),
);
const candyAttack = eastWest(
  clip("candy-cane-chop_e", 23, 31, 0, 192, 64, 64, 120),
);

const gingerbreadWalk = eastWest(
  clip("walk_e", 0, 7, 0, 0, 64, 64, 120),
);
const gingerbreadAttack = eastWest(
  clip("atk-spear-quick-jab_e", 8, 15, 0, 64, 64, 64, 120),
);
const gingerbreadIdle = eastWest(still("walk_e", 0, 0, 0, 64, 64, 120));

const poppyWalk = directions(
  clip("walk_s", 0, 7, 0, 0, 96, 64, 60),
  clip("walk_n", 16, 23, 0, 128, 96, 64, 60),
  clip("walk_e", 8, 15, 0, 64, 96, 64, 60),
  clip("walk_w", 24, 31, 0, 192, 96, 64, 60),
);
const poppyIdle = directions(
  clip("idle", 32, 37, 0, 256, 96, 64, 160),
  still("walk_n", 16, 0, 128, 96, 64, 60),
  clip("idle_e", 38, 43, 0, 320, 96, 64, 160),
  mirror(clip("idle_e", 38, 43, 0, 320, 96, 64, 160)),
);
const poppyAttack = eastWest(
  clip("hoe", 44, 52, 0, 384, 96, 64, 90),
);

export const CLASS_SPRITE_METADATA = {
  sword: {
    frameWidth: 64, frameHeight: 64, drawScale: 0.5,
    portrait: { tag: "idle_s", frame: 32, x: 0, y: 256, w: 64, h: 64 },
    animations: { idle: kestrelIdle, walk: kestrelWalk, attack: kestrelAttack },
  },
  shadow: {
    frameWidth: 64, frameHeight: 64, drawScale: 0.5,
    portrait: { tag: "idle_e", frame: 0, x: 0, y: 0, w: 64, h: 64 },
    animations: { idle: candyIdle, walk: candyWalk, attack: candyAttack },
  },
  body: {
    frameWidth: 64, frameHeight: 64, drawScale: 0.5,
    portrait: { tag: "walk_e", frame: 0, x: 0, y: 0, w: 64, h: 64 },
    animations: { idle: gingerbreadIdle, walk: gingerbreadWalk, attack: gingerbreadAttack },
  },
  alchemist: {
    frameWidth: 96, frameHeight: 64, drawScale: 0.5,
    portrait: { tag: "idle", frame: 32, x: 0, y: 256, w: 96, h: 64 },
    animations: { idle: poppyIdle, walk: poppyWalk, attack: poppyAttack },
  },
};
