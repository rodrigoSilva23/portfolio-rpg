/** Segredos do mapa. O que cada um diz fica em `Secrets`, nos arquivos de src/messages. */
import { DRAGON, drawDragon } from "./dragon";
import { CASTLE_SITE, DENSITY, places, siteOf, WORLD } from "./map";
import { paintBoat } from "./scenery";
import { hash, INK, LOOP, looped, type Draw, type Pixels, type Ramp } from "./pixels";

export const secretIds = ["lighthouse", "bug", "teapot", "duck", "dragon", "konami", "console", "scooter", "chimney", "clock", "legacy", "kraken"] as const;
export type SecretId = (typeof secretIds)[number];

/** ↑↑↓↓←→←→BA */
export const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
/** Carinhos até o dragão dormir. */
export const SLEEPY = 10;

const [lightX, lightY] = siteOf(places.findIndex(({ id }) => id === "aquarela")).map((n) => n * DENSITY);
const [keepX, keepY] = CASTLE_SITE.map((n) => n * DENSITY);
/** Áreas tocáveis, em pixels de arte: canto de cima, à esquerda. */
export const spots = {
  lighthouse: { x: lightX - 16, y: lightY - 76, width: 32, height: 78 },
  castle: { x: keepX - 50, y: keepY - 86, width: 100, height: 86 },
  teapot: { x: 642, y: 334, width: 24, height: 22 },
  duck: { x: 98, y: 395, width: 20, height: 20 },
  bug: { x: 412, y: 178, width: 26, height: 24 },
  scooter: { x: 346, y: 190, width: 42, height: 32 },
  chimney: { x: 181, y: 56, width: 26, height: 62 },
  clock: { x: 482, y: 76, width: 21, height: 21 },
  legacy: { x: 743, y: 84, width: 25, height: 38 },
  kraken: { x: 230, y: 340, width: 100, height: 76 },
};

/** Bule que se recusa a passar café (HTTP 418). */
export const drawTeapot: Draw = looped((p, frame) => {
  const china: Ramp = ["#4c3a8c", "#8a7cc8", "#cfc6f0", "#f4f0ff", "#ffffff"];
  for (let i = 0; i < 3; i++) {
    const k = (frame / LOOP + i / 3) % 1;
    p.disc(k > 0.6 ? "#ffffff50" : "#ffffffa0", 20 + Math.sin((k + i) * 6) * 1.5, 7 - k * 6, 0.6 + k);
  }
  p.part(INK, (q) => {
    q.ring(china[2], 5, 14, 3, 4, 1);
    q.limb(china, [[16, 16, 2], [20, 10, 1.2]]);
    q.ball(china, 11, 15, 7, 5.5);
    q.rect("#c07eff", 5, 14, 12);
    q.ball(china, 11, 9, 4, 1.4);
    q.dot("#ffd44a", 11, 7);
  });
});

/** Patinho de borracha, à deriva. */
export const drawDuck: Draw = looped((p, frame) => {
  const y = Math.round(Math.sin((frame / LOOP) * Math.PI * 4));
  const rubber: Ramp = ["#b8741c", "#f0a828", "#ffd44a", "#fff09a"];
  p.part(INK, (q) => {
    q.ball(rubber, 9, 13 + y, 6.5, 3.6);
    q.poly(rubber, [[2, 9 + y], [6, 12 + y], [4, 14 + y]]);
    q.ball(rubber, 12, 7 + y, 3.8);
    q.rect("#f0622a", 15, 8 + y, 3, 2);
    q.rect("#241018", 13, 6 + y, 1, 2);
  });
  p.rect("#b8d0ff", frame % 12 < 6 ? 1 : 2, 17, 6);
  p.rect("#ffffff", frame % 12 < 6 ? 10 : 9, 17, 7);
});

/** Enquanto a cena toca, a parte fixa correspondente some do mapa (`hides` é a chave em scenery.ts). */
export const scenes: Partial<Record<SecretId, { time: number; hides?: string }>> = {
  scooter: { time: 7000, hides: "scooter" },
  chimney: { time: 8000, hides: "factory-smoke" },
  clock: { time: 6000, hides: "clock" },
  kraken: { time: 7000 },
};

/** Caminho da entrega, pela estrada, até sair do mapa. */
export const DELIVERY = [[370, 213], [326, 236], [268, 236], [268, 292], [248, 312], [140, 312], [116, 332], [-40, 332]];
export const PARCEL = { width: 18, height: 17 };
export const drawParcel: Draw = (p) => {
  p.disc("#160b2850", 10, 14, 8, 2);
  p.part(INK, (q) => {
    q.poly(["#8a5638", "#b57c4e", "#dca86e"], [[2, 4], [15, 4], [15, 14], [2, 14]]);
    q.rect("#f0d0a0", 2, 4, 13, 2);
    q.rect("#d43c2a", 8, 4, 2, 10);
  });
};

const glyphs: Record<string, string[]> = {
  "<": ["  #", " # ", "#  ", " # ", "  #"],
  "?": ["## ", "  #", " # ", "   ", " # "],
  p: ["   ", "## ", "# #", "## ", "#  "],
  h: ["#  ", "#  ", "## ", "# #", "# #"],
  "{": [" ##", " # ", "#  ", " # ", " ##"],
  "}": ["## ", " # ", "  #", " # ", "## "],
  ";": ["   ", " # ", "   ", " # ", "#  "],
};
/** A fábrica solta fumaça em forma de código. */
export const CODE_SMOKE = { x: 60, y: 2, width: 156, height: 66 };
export const drawCodeSmoke: Draw = looped((p, frame) => {
  ["<?php", "{}", ";"].forEach((text, i) => {
    const k = (frame / LOOP + i / 3) % 1;
    const [x, y] = [128 - k * 88, 54 - Math.min(1, k * 1.4) * 40];
    const size = Math.min(1, k * 4 + 0.15);
    const half = (text.length * 4 + 5) * size;
    const tone = k > 0.85 ? "#d9d2ee90" : "#eeeafa";
    p.disc(tone, x, y, half, 8 * size);
    [-0.6, 0.1, 0.65].forEach((d, n) => p.disc(tone, x + d * half, y + (n % 2 ? -3 : 2) * size, half * 0.42, 8 * size));
    if (size < 1 || k > 0.94) return;
    [...text].forEach((letter, n) =>
      glyphs[letter].forEach((row, j) => [...row].forEach((bit, c) => bit === "#" && p.rect("#4a1a9c", x + (n - text.length / 2) * 8 + 1 + c * 2, y - 5 + j * 2, 2, 2))),
    );
  });
});

/** Ponteiros disparados. */
export const drawRushedClock: Draw = (p, frame) => {
  const hand = (color: string, angle: number, length: number) => p.line(color, 7, 7, 7 + Math.sin(angle) * length, 7 - Math.cos(angle) * length);
  hand(INK, frame * 0.7, 4.4);
  hand("#d43c2a", frame * 0.12, 3);
};

/** Um tentáculo antigo que segura a placa de "não mexa". */
export const drawLegacy: Draw = looped((p, frame) => {
  const t = (frame / LOOP) * Math.PI * 2;
  const down = Math.round(Math.max(0, Math.sin(t) - 0.4) * 22);
  const sway = Math.sin(t * 2) * 1.5;
  p.part(INK, (q) => q.limb(["#2f3a2c", "#4c6040", "#74905a", "#a8c480"], [[13, 40 + down, 4.5], [10, 28 + down, 3.6], [15 + sway, 20 + down, 2.4]]));
  [[12, 32], [10, 27], [12, 23]].forEach(([x, y]) => p.dot("#d8ecb0", x + 1, y + down));
  p.part(INK, (q) => {
    q.poly(["#c48a24", "#ffc53d", "#ffe08a"], [[4 + sway, 5 + down], [21 + sway, 3 + down], [22 + sway, 16 + down], [5 + sway, 18 + down]]);
    q.rect("#a8242e", 12 + sway, 6 + down, 3, 6);
    q.rect("#a8242e", 12 + sway, 14 + down, 3, 2);
  });
  // Some abaixo da linha d'água
  p.data.fill(0, 34 * p.width * 4);
  p.rect("#b8d0ff", frame % 12 < 6 ? 5 : 6, 34, 6);
  p.rect("#ffffff", frame % 12 < 6 ? 14 : 13, 35, 7);
});

export const KRAKEN = { width: 100, height: 76 };
/** O Polvo dos Endpoints sobe, pega o barco e afunda com ele. */
export const drawKraken: Draw = (p, frame) => {
  const ease = (from: number, to: number) => {
    const k = Math.max(0, Math.min(1, (frame - from) / (to - from)));
    return k * k * (3 - 2 * k);
  };
  const sea = 72;
  const up = ease(3, 14) - ease(52, 64);
  const boatY = sea - 50 * ease(15, 24) * up + (1 - up) * 34 * ease(52, 53) - (frame < 15 ? Math.sin(frame) : 0);
  const skin: Ramp = ["#0b4a56", "#12717a", "#1fa09c", "#4accb8", "#a6f2dc"];
  const arm = (points: [number, number, number][]) => {
    p.part("#062a34", (q) => q.limb(skin, points));
    // Cada tentáculo termina num conector
    const [x, y] = points[points.length - 1];
    p.part("#062a34", (q) => q.rect("#ffd44a", x - 2, y - 2, 4, 3));
  };
  const wave = (i: number) => Math.sin(frame * 0.35 + i * 1.7) * 4;
  [[12, 0, -1], [88, 1, 1]].forEach(([x, i, side]) => arm([[x, 80, 5], [x + wave(i) * 0.5, 80 - up * 26, 4], [x + side * 5 + wave(i), 80 - up * 46, 2]]));
  p.part("#062a34", (q) => {
    const y = 92 - up * 42;
    q.ball(skin, 50, y - 4, 18, 17, (x, j) => (hash(x >> 2, (j - Math.round(y)) >> 2) > 0.82 ? 0.25 : 0));
    q.ball(skin, 50, y + 9, 19, 10);
    [-8, 7].forEach((d, i) => {
      q.disc("#ffe08a", 50 + d, y + 1, 4.6, 4);
      q.rect("#241018", 49 + d, y - 2, 3, 4);
      q.line("#062a34", 50 + d - (i ? 4 : 5), y - (i ? 3 : 6), 50 + d + (i ? 5 : 4), y - (i ? 6 : 3), 2);
    });
    q.rect("#062a34", 44, y + 9, 13, 2);
    [45, 49, 53].forEach((x) => q.rect("#ffffff", x, y + 9, 2, 2));
  });
  paintBoat(p, 50, boatY);
  const grip = boatY + 4;
  [[30, -1, 2], [70, 1, 3]].forEach(([x, side, i]) => arm([[x, 82, 5], [x + side * 9 + wave(i) * 0.4, 80 - up * 24, 4], [50 + side * (18 - 6 * up), Math.min(80, grip + (1 - up) * 20), 2.2]]));
  p.data.fill(0, sea * p.width * 4);
  // Espuma em volta de quem sai da água
  for (let i = 0; i < 15; i++) {
    const x = 6 + i * 6 + (frame % 4 < 2 ? 0 : 2);
    p.rect(i % 3 ? "#ffffff" : "#b8d0ff", x, sea - 1 + (i % 2), 4, 2);
    if (frame < 16 || frame > 50) p.disc("#ffffffc0", x, sea - 3 - hash(i, frame) * 10, 1.4);
  }
};

/** Pedra suspeita: de vez em quando, um par de antenas espia. `knocked` a faz tremer. */
const stone = (knocked: boolean): Draw => (p, frame) => {
  const at = frame % 40;
  const x = 13 + (knocked && frame < 7 ? (frame % 2 ? 2 : -2) : 0);
  const peek = at > 28 ? Math.min(4, at - 28, 40 - at) : 0;
  p.disc("#160b2850", 14, 20, 10, 3);
  if (peek) [-3, 2].forEach((d) => {
    p.line(INK, x + d, 9, x + d * 1.6, 8 - peek);
    p.rect("#ff6b6b", x + d * 1.6, 7 - peek, 2, 2);
  });
  p.part(INK, (q) => {
    q.ball(["#2c2844", "#454064", "#68628a", "#8f88ae", "#bcb5d4"], x, 14, 9, 6.5, (i, j) => (hash((i - x) >> 1, j >> 1) - 0.5) * 0.26, 2.6);
    q.line("#2c2844", x + 1, 10, x + 3, 15);
  });
};
export const drawStone = stone(false);
export const drawKnocked = stone(true);

/** O bug, sempre de saída. */
export const BUG = { width: 20, height: 16 };
export const drawBug: Draw = (p, frame) => {
  const step = frame % 2 ? 1 : -1;
  [6, 10, 14].forEach((x, i) => {
    const swing = i % 2 ? step : -step;
    p.line(INK, x, 9, x + swing, 14);
    p.line(INK, x, 7, x - swing, 2);
  });
  p.part(INK, (q) => {
    q.ball(["#7a1228", "#c42a3c", "#f0524c", "#ffa08a"], 9, 8, 5.5, 4);
    q.line(INK, 5, 8, 13, 8);
    [[7, 6], [11, 6], [8, 10]].forEach(([x, y]) => q.rect(INK, x, y, 2, 1));
    q.ball(["#241a32", "#4a3a5c"], 15, 8, 2.4);
    q.dot("#ffffff", 16, 7);
  });
};

/** Corações do carinho. */
export const HEARTS = { width: 44, height: 34 };
export const drawHearts: Draw = (p, frame) => {
  [[12, 0], [23, 3], [33, 1]].forEach(([x, wait], i) => {
    const age = frame - wait;
    if (age < 0 || age > 13) return;
    const [cx, cy] = [Math.round(x + Math.sin(age * 0.7 + i) * 2), 28 - age * 2];
    p.part(INK, (q) => {
      q.disc("#ff5a8a", cx - 2, cy, 1.6);
      q.disc("#ff5a8a", cx + 2, cy, 1.6);
      q.poly("#ff5a8a", [[cx - 4, cy + 1], [cx + 4, cy + 1], [cx, cy + 5]]);
      q.dot("#ffffff", cx - 2, cy - 1);
    });
  });
};

/** Faísca gigante, com fogo de verdade. */
export const GIANT = { width: 112, height: 44 };
export const drawGiant: Draw = looped((p, frame) => {
  const y = 21;
  for (let i = 26; i >= 0; i--) {
    const k = (i / 26 + frame / 9) % 1;
    const tones = ["#fff2b0", "#ffc53d", "#ff7a2e", "#d43c2a", "#a8242490"];
    p.disc(tones[Math.min(4, Math.floor(k * 5))], 40 + k * 62, y + (hash(i, frame) - 0.5) * k * 26 + k * 4, 2 + k * 6);
  }
  const body = new (p.constructor as typeof Pixels)(DRAGON.width, DRAGON.height);
  drawDragon(body, frame, "fire");
  for (let i = 0; i < body.data.length; i += 4) {
    if (!body.data[i + 3]) continue;
    const at = (Math.floor(i / 4 / DRAGON.width) * p.width + ((i / 4) % DRAGON.width)) * 4;
    p.data.set(body.data.subarray(i, i + 4), at);
  }
});

const isSea = (x: number, y: number) => Math.min(x, y, WORLD.width * DENSITY - x, WORLD.height * DENSITY - y) < 14;
/** Luzes da noite: janelas, postes e as estrelas refletidas no mar. */
export const drawNight: Draw = (p) => {
  const at = (index: number, dx: number, dy: number) => {
    const [x, y] = siteOf(index);
    return [x * DENSITY + dx, y * DENSITY + dy] as const;
  };
  const halo = (x: number, y: number, r: number) => {
    p.disc("#ffb84020", x, y, r);
    p.disc("#ffd06a38", x, y, r * 0.6);
  };
  // Casas: [região, x, largura, altura], como em scripts/draw-journey.mjs
  [[0, -22, 38, 21, 0], [0, 32, 27, 17, 5], [1, -30, 58, 23, 0], [2, -28, 50, 24, 0], [4, -33, 66, 22, 0]].forEach(([index, dx, w, h, dy]) => {
    for (let i = 5; i < w - 9; i += 12) {
      if (Math.abs(i + 3 - w / 2) <= 8) continue;
      const [x, y] = at(index, dx + i, dy - h + 7);
      halo(x + 3, y + 4, 11);
      p.rect("#ffe07a", x, y, 6, 7);
      p.rect("#fff6c8", x, y, 5, 3);
      p.rect("#5a3628", x + 3, y, 1, 7);
    }
  });
  [[0, 24, 6], [2, -38, 4], [3, -46, 8], [3, 46, 8], [4, -42, 6]].forEach(([index, dx, dy]) => {
    const [x, y] = at(index, dx, dy - 16);
    halo(x, y, 17);
    p.rect("#ffe08a", x - 2, y - 2, 5, 5);
    p.rect("#ffffff", x - 1, y - 1, 2, 2);
  });
  const [courtX, courtY] = at(3, 0, -12);
  halo(courtX, courtY, 18);
  p.rect("#ffd86a", courtX - 4, courtY - 7, 9, 15);
  halo(keepX, keepY - 14, 24);
  p.ball(["#ffb627", "#ffe08a", "#fffbe0"], keepX, keepY - 9, 8, 9);
  [[0, -61], [-42, -39], [43, -39]].forEach(([dx, dy]) => {
    halo(keepX + dx, keepY + dy, 8);
    p.rect("#ffe07a", keepX + dx - 2, keepY + dy - 3, 5, 8);
  });
  for (let i = 0; i < 900; i++) {
    const [x, y] = [hash(i, 5) * p.width, hash(i, 17) * p.height];
    if (isSea(x, y)) p.dot(["#ffffff", "#b8d0ff", "#ffe8b0"][i % 3], x, y);
  }
};
/** Estas estrelas piscam. */
export const drawTwinkle: Draw = (p) => {
  for (let i = 0; i < 260; i++) {
    const [x, y] = [hash(i, 41) * p.width, hash(i, 53) * p.height];
    if (!isSea(x, y)) continue;
    p.line("#d8e6ff", x - 1, y, x + 1, y);
    p.line("#d8e6ff", x, y - 1, x, y + 1);
    p.dot("#ffffff", x, y);
  }
};
