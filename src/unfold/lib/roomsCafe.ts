// Temporary room artwork for testing Unfold's original fold and camera mechanics.
// The five room textures can be replaced individually after interaction approval.
import type { Sketch } from "./sketch";

type PopUp = {
  size: number;
  at: [number, number];
  draw: (s: Sketch) => void;
  halo?: number;
  asset?: string;
  spot?: string;
  aspect?: number;
  lift?: number;
  align?: "left-wall" | "right-wall";
  turnTowardViewer?: number;
  sway?: number;
  layer?: number;
  aboveFloor?: boolean;
};
export type Room = {
  name: string;
  mood: string;
  left: (s: Sketch) => void;
  leftDecal?: { asset: string; x: number; y: number; w: number; h: number; spot?: string };
  right: (s: Sketch) => void;
  rightDecal?: { asset: string; x: number; y: number; w: number; h: number; spot?: string };
  floor: (s: Sketch) => void;
  popups: PopUp[];
};

const chapters = [
  { name: "猫咪档案", wall: "#fff5ea", floor: "#fff0df", accent: "#e8b3a7" },
  { name: "菜单与价格", wall: "#f7e9d9", floor: "#ead4b6", accent: "#dcae7b" },
  { name: "到店指引", wall: "#f6ebdf", floor: "#e9dbc6", accent: "#a8baa0" },
  { name: "活动", wall: "#fae5df", floor: "#efd8c4", accent: "#ebb8a9" },
  { name: "关于我们", wall: "#f5e9de", floor: "#e8d9c1", accent: "#b4bf9b" },
];

function blossom(s: Sketch, color: string, cx: number, cy: number, r: number) {
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const x = cx + Math.cos(a) * r * 0.64;
    const y = cy + Math.sin(a) * r * 0.64;
    s.fill(s.ellipsePts(x, y, r * 0.48, r * 0.35), color, { alpha: 0.65 });
    s.ellipse(x, y, r * 0.48, r * 0.35, { w: 1.2, alpha: 0.55 });
  }
  s.fill(s.ellipsePts(cx, cy, r * 0.2, r * 0.2), "#d49b62", { alpha: 0.8 });
}

function wall(s: Sketch, color: string, accent: string, side: "left" | "right") {
  s.washAll(color, 0.9);
  // Gentle pencil lines keep the wall legible as an upright sheet while content is blank.
  s.line(0.08, 0.08, 0.92, 0.08, { w: 1.1, alpha: 0.24 });
  s.line(0.08, 0.91, 0.92, 0.91, { w: 1.3, alpha: 0.32 });
  const x = side === "left" ? 0.24 : 0.76;
  blossom(s, accent, x, 0.23, 0.035);
}

function floor(s: Sketch, color: string) {
  s.washAll(color, 0.9);
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    s.line(0.06, t, 0.94, t, { w: 1.15, alpha: 0.2 });
  }
}

function catFloor(s: Sketch) {
  floor(s, chapters[0].floor);
}

function visitFloor(s: Sketch) {
  floor(s, chapters[2].floor);
  const dottedRoute = (start: [number, number], bend: [number, number], end: [number, number], color: string) => {
    for (let i = 0; i < 17; i++) {
      const t = i / 16;
      const q = 1 - t;
      const alongRight = q * q * start[0] + 2 * q * t * bend[0] + t * t * end[0];
      const alongLeft = q * q * start[1] + 2 * q * t * bend[1] + t * t * end[1];
      const radius = 0.012 + 0.003 * (1 - t);
      s.fill(s.ellipsePts(alongRight, 1 - alongLeft, radius, radius * 0.78), color, { alpha: 0.72, jitter: 0.15 });
    }
  };
  dottedRoute([0.10, 0.73], [0.43, 0.68], [0.18, 0.18], "#98a674");
  dottedRoute([0.91, 0.20], [0.78, 0.54], [0.18, 0.18], "#e5aaa6");
}

function eventBunting(s: Sketch) {
  const colors = ["#edafa6", "#ffeed2", "#bec8a2"];
  s.stroke([[0.08, 0.14], [0.29, 0.18], [0.50, 0.19], [0.71, 0.18], [0.92, 0.14]], { w: 2.1, alpha: 0.54 });
  for (let i = 0; i < 7; i++) {
    const x = 0.10 + i * 0.115;
    const y = 0.15 + 0.035 * Math.sin(Math.PI * (i + 0.5) / 7);
    const flag: [number, number][] = [[x, y], [x + 0.105, y], [x + 0.094, y + 0.048], [x + 0.052, y + 0.063], [x + 0.011, y + 0.048]];
    s.sticker(flag, 3, 0.08, "#fffaf2");
    s.fill(flag, colors[i % colors.length], { alpha: 0.75 });
    s.stroke(flag, { closed: true, w: 1, alpha: 0.35 });
  }
}

function outdoorWall(s: Sketch, side: "left" | "right") {
  s.washAll("#ffeade", 0.94);
  const cloudX = side === "left" ? 0.34 : 0.62;
  for (let i = 0; i < 4; i++) {
    s.fill(s.ellipsePts(cloudX + (i - 1.5) * 0.078, 0.27 + (i % 2) * 0.014, 0.092, 0.038), "#fffaf0", { alpha: 0.6, jitter: 0.08 });
  }
}

function outdoorFloor(s: Sketch) {
  s.washAll("#f2e3cf", 0.94);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 6; col++) {
      if ((row + col) % 2 === 0) s.fill(s.rectPts(col / 6, row / 6, 1 / 6, 1 / 6), "#e8cda9", { alpha: 0.13, jitter: 0.06 });
    }
  }
  for (let i = 1; i < 6; i++) {
    s.line(i / 6, 0, i / 6, 1, { w: 1, alpha: 0.17 });
    s.line(0, i / 6, 1, i / 6, { w: 1, alpha: 0.17 });
  }
  for (const [x, y] of [[0.15, 0.7], [0.34, 0.84], [0.68, 0.71], [0.84, 0.91]]) {
    s.fill([[x - 0.012, y + 0.015], [x, y - 0.01], [x + 0.01, y + 0.015]], "#a9b685", { alpha: 0.65 });
  }
}

function blankCutout(s: Sketch, accent: string, spot = "detail") {
  const card = s.rectPts(0.13, 0.16, 0.74, 0.77);
  s.sticker(card, 8, 0.18, "#fffaf2");
  s.maskFill(card);
  s.stroke(card, { closed: true, w: 2, alpha: 0.85 });
  blossom(s, accent, 0.5, 0.49, 0.13);
  s.line(0.26, 0.82, 0.74, 0.82, { w: 1.3, alpha: 0.4 });
  s.mark(spot, s.rectPts(0.18, 0.2, 0.64, 0.65), 0.02);
}

const catRoom: Room = {
  name: "猫咪档案",
  mood: "",
  left: (s) => wall(s, chapters[0].wall, chapters[0].accent, "left"),
  right: (s) => wall(s, chapters[0].wall, chapters[0].accent, "right"),
  rightDecal: { asset: "assets/cats/cherry-window-front-v1.png", x: 0.27, y: 0.18, w: 0.58, h: 0.58 },
  floor: catFloor,
  popups: [
    { size: 0.742, aspect: 1.1, at: [0.30, 0.30], asset: "assets/cats/cat-tree-v1.png", draw: (s) => blankCutout(s, "#d7a272", "tree") },
    { size: 0.34, aspect: 2, at: [0.31, 0.31], lift: 0.55, asset: "assets/cats/cat-gray-reclining-v2-no-tab.png", spot: "cat-gray", draw: (s) => blankCutout(s, "#c4a797", "cat-gray") },
    { size: 0.348, aspect: 2, at: [0.64, 0.44], asset: "assets/cats/cat-orange-sleeping-v2-no-tab.png", spot: "cat-orange", draw: (s) => blankCutout(s, "#e6a16d", "cat-orange") },
    { size: 0.54, aspect: 1.28, at: [0.42, 0.89], asset: "assets/cats/cat-brown-standing-v2-no-tab.png", spot: "cat-brown", draw: (s) => blankCutout(s, "#ac9583", "cat-brown") },
    { size: 0.48, aspect: 1.09, at: [0.77, 0.93], asset: "assets/cats/cat-cream-sitting-v2-no-tab.png", spot: "cat-cream", draw: (s) => blankCutout(s, "#f0c092", "cat-cream") },
    { size: 0.525, aspect: 0.85, at: [0.85, 0.12], asset: "assets/cats/cat-calico-sitting-v2-no-tab.png", spot: "cat-calico", draw: (s) => blankCutout(s, "#d9ac91", "cat-calico") },
    { size: 0.2, aspect: 1.5, at: [0.88, 0.47], asset: "assets/cats/toy-mouse-v2-no-tab.png", draw: (s) => blankCutout(s, "#d7b99a", "toy-mouse") },
    { size: 0.16, aspect: 1.5, at: [0.64, 0.47], asset: "assets/cats/yarn-ball-v2-no-tab.png", draw: (s) => blankCutout(s, "#e7aaa8", "yarn-ball") },
  ],
};

const menuRoom: Room = {
  name: "菜单与价格",
  mood: "",
  left: (s) => wall(s, chapters[1].wall, chapters[1].accent, "left"),
  right: (s) => wall(s, chapters[1].wall, chapters[1].accent, "right"),
  rightDecal: { asset: "assets/cats/cherry-window-front-v1.png", x: 0.27, y: 0.17, w: 0.57, h: 0.57, spot: "menu-window" },
  floor: (s) => floor(s, chapters[1].floor),
  popups: [
    { size: 0.72, aspect: 1.5, at: [0.10, 0.52], lift: -0.065, align: "left-wall", turnTowardViewer: 0.33, layer: 10, aboveFloor: true, asset: "assets/menu/coffee-bar-v2-perspective.png", spot: "coffee-bar", draw: (s) => blankCutout(s, "#dcae7b", "coffee-bar") },
    { size: 0.61, aspect: 1.21, at: [0.64, 0.67], layer: 20, asset: "assets/menu/round-table-v2-no-tab.png", spot: "round-table", draw: (s) => blankCutout(s, "#dda96f", "round-table") },
    { size: 0.35, aspect: 1.08, at: [0.51, 0.96], layer: 20, asset: "assets/menu/stool-v2-no-tab.png", spot: "stool-left", draw: (s) => blankCutout(s, "#dda96f", "stool-left") },
    { size: 0.35, aspect: 1.08, at: [0.95, 0.55], layer: 20, asset: "assets/menu/stool-v2-no-tab.png", spot: "stool-right", draw: (s) => blankCutout(s, "#dda96f", "stool-right") },
    { size: 0.21, aspect: 1.5, at: [0.68, 0.78], lift: 0.47, layer: 20, asset: "assets/menu/latte-v2-no-tab.png", spot: "latte", draw: (s) => blankCutout(s, "#efbd91", "latte") },
    { size: 0.2592, aspect: 1.33, at: [0.82, 0.75], lift: 0.47, layer: 20, asset: "assets/menu/cake-v2-no-tab.png", spot: "cake", draw: (s) => blankCutout(s, "#efbd91", "cake") },
  ],
};

const visitRoom: Room = {
  name: "到店指引",
  mood: "",
  left: (s) => wall(s, chapters[2].wall, chapters[2].accent, "left"),
  right: (s) => wall(s, chapters[2].wall, chapters[2].accent, "right"),
  floor: visitFloor,
  popups: [
    { size: 0.34, aspect: 2.55, at: [0.19, 0.56], lift: 0.64, layer: 25, sway: 0.012, asset: "assets/visit/sakura-branch-v1.png", draw: (s) => blankCutout(s, "#e8b3a7", "visit-sakura") },
    { size: 0.90, aspect: 0.74, at: [0.18, 0.18], lift: -0.025, layer: 10, aboveFloor: true, asset: "assets/visit/cafe-door-v1.png", spot: "visit-door", draw: (s) => blankCutout(s, "#e8b3a7", "visit-door") },
    { size: 0.74, aspect: 0.75, at: [0.22, 0.87], lift: -0.035, align: "left-wall", turnTowardViewer: 0.52, layer: 20, aboveFloor: true, asset: "assets/visit/metro-entrance-v1.png", spot: "visit-metro", draw: (s) => blankCutout(s, "#9d9d6d", "visit-metro") },
    { size: 0.72, aspect: 0.74, at: [0.74, 0.18], lift: -0.025, layer: 20, aboveFloor: true, asset: "assets/visit/bus-stop-v1.png", spot: "visit-bus-stop", draw: (s) => blankCutout(s, "#e9aaa1", "visit-bus-stop") },
    { size: 0.32, aspect: 1.50, at: [0.94, 0.20], lift: -0.015, layer: 30, aboveFloor: true, asset: "assets/visit/minibus-v1.png", spot: "visit-bus", draw: (s) => blankCutout(s, "#e9aaa1", "visit-bus") },
  ],
};

const eventsRoom: Room = {
  name: "活动",
  mood: "",
  left: (s) => wall(s, chapters[3].wall, chapters[3].accent, "left"),
  leftDecal: { asset: "assets/events/photo-gallery-v1.png", x: -0.02, y: 0.06, w: 1.04, h: 0.87, spot: "event-gallery" },
  right: (s) => { wall(s, chapters[3].wall, chapters[3].accent, "right"); eventBunting(s); },
  floor: (s) => floor(s, chapters[3].floor),
  popups: [
    { size: 0.69, aspect: 0.89, at: [0.72, 0.22], lift: 0.27, layer: 15, sway: 0.014, asset: "assets/events/balloon-bouquet-v1.png", draw: (s) => blankCutout(s, "#ebb8a9", "event-balloons") },
    { size: 0.68, aspect: 1.76, at: [0.66, 0.66], lift: -0.025, layer: 20, aboveFloor: true, asset: "assets/events/dessert-table-v1.png", spot: "event-desserts", draw: (s) => blankCutout(s, "#ebb8a9", "event-desserts") },
  ],
};

const aboutRoom: Room = {
  name: "关于我们",
  mood: "",
  left: (s) => outdoorWall(s, "left"),
  leftDecal: { asset: "assets/about/wall-shrubs-v1.png", x: -0.13, y: 0.65, w: 1.26, h: 0.42 },
  right: (s) => outdoorWall(s, "right"),
  rightDecal: { asset: "assets/about/wall-shrubs-v1.png", x: -0.13, y: 0.65, w: 1.26, h: 0.42 },
  floor: outdoorFloor,
  popups: [
    { size: 1.10, aspect: 1.20, at: [0.42, 0.42], lift: -0.10, layer: 10, aboveFloor: true, asset: "assets/about/cafe-storefront-v1.png", spot: "about-cafe", draw: (s) => blankCutout(s, "#d8ad7e", "about-cafe") },
    { size: 0.96, aspect: 0.75, at: [0.26, 0.78], lift: -0.05, layer: 20, aboveFloor: true, sway: 0.008, asset: "assets/about/sakura-tree-v1.png", draw: (s) => blankCutout(s, "#edb9ae", "about-tree") },
    { size: 0.26, aspect: 1.65, at: [0.87, 0.37], lift: -0.055, layer: 30, aboveFloor: true, asset: "assets/cats/cat-orange-sleeping-v2-no-tab.png", draw: (s) => blankCutout(s, "#e6a16d", "about-cat") },
  ],
};

export const ROOMS: Room[] = [catRoom, menuRoom, visitRoom, eventsRoom, aboutRoom];

export function drawFrontCover(s: Sketch) {
  // Paper-only fallback if the supplied cover art has not loaded.
  s.washAll("#fff5e9", 0.8);
  s.rect(0.07, 0.07, 0.86, 0.86, { w: 2.6 });
}

export function drawBackCover(s: Sketch) {
  s.washAll("#fff5e9", 0.8);
  s.rect(0.07, 0.07, 0.86, 0.86, { w: 2 });
}
