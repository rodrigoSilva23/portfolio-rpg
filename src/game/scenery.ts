/** O que se mexe no mapa. As construções são fixas em map.png (scripts/draw-journey.mjs); aqui ficam só as partes vivas, em pixels de arte. */
import { CASTLE_SITE, DENSITY, siteOf } from "./map";
import { hash, INK, LOOP, looped, type Draw, type Pixels, type Ramp } from "./pixels";

type Actor = { key: string; width: number; height: number; x: number; y: number; fps: number; draw: Draw; /** Brilha por cima da noite. */ glow?: boolean };
const TAU = Math.PI * 2;
const turn = (frame: number) => (frame % LOOP) / LOOP;

/** Colunas de fumaça: cada boca é [x, y, tamanho]. */
const smoke = (mouths: [number, number, number][], tones: string[]): Draw =>
  looped((p, frame) =>
    mouths.forEach(([x, y, size], mouth) => {
      for (let i = 4; i >= 0; i--) {
        const k = (turn(frame) + i / 5 + mouth * 0.37) % 1;
        const drift = k * k * 20 * size + Math.sin((k + mouth) * TAU) * 1.5;
        p.disc(tones[Math.min(tones.length - 1, Math.floor(k * tones.length))], x + drift, y - k * 34 * size, (1.6 + k * 5) * size);
      }
    }),
  );

const cog: Draw = looped((p, frame) => {
  const metal: Ramp = ["#8f98b4", "#c2c8dc", "#eef0fa"];
  for (let i = 0; i < 8; i++) {
    const a = ((i + turn(frame)) / 8) * TAU;
    p.ball(metal, 13 + Math.cos(a) * 9, 13 + Math.sin(a) * 9, 2, 2, undefined, 4);
  }
  p.ball(["#6a7090", ...metal], 13, 13, 8);
  p.disc("#2c2844", 13, 13, 3);
  for (let i = 0; i < 4; i++) {
    const a = ((i * 2 + turn(frame)) / 8) * TAU;
    p.dot("#6a7090", 13 + Math.cos(a) * 5.5, 13 + Math.sin(a) * 5.5);
  }
  p.outline();
});

/** O raio do letreiro pisca em falso de vez em quando. */
const bolt: Draw = looped((p, frame) => {
  const off = [4, 6, 7, 22].includes(frame);
  if (!off) p.disc(frame % 12 < 6 ? "#ffe08a30" : "#ffe08a48", 12, 13, 12);
  p.part(INK, (q) => q.poly(off ? "#a8742a" : frame % 12 < 2 ? "#ffffff" : "#ffe08a", [[10, 2], [20, 2], [15, 10], [22, 10], [9, 24], [13, 14], [6, 14]]));
});

/** Moto de entregas ligada, esperando o próximo pedido. */
export const scooter: Draw = looped((p, frame) => {
  const [mx, ground] = [24, 23];
  const my = ground - (frame % 4 < 2 ? 0 : 1);
  for (let i = 0; i < 3; i++) {
    const k = (turn(frame * 2) + i / 3) % 1;
    p.disc(k > 0.6 ? "#d9d2ee60" : "#d9d2eea0", mx - 14 - k * 8, ground - 1 - k * 5, 1 + k * 2);
  }
  p.part(INK, (q) => {
    q.rect("#d43c2a", mx - 16, my - 17, 12, 11);
    q.rect("#ff8a6a", mx - 16, my - 17, 12, 2);
    q.rect("#ffffff", mx - 12, my - 13, 4, 4);
    q.poly("#ffb627", [[mx - 10, my - 6], [mx + 6, my - 6], [mx + 10, my - 13], [mx + 13, my - 12], [mx + 11, my - 2], [mx - 10, my - 2]]);
    q.rect("#3a2a4a", mx - 4, my - 9, 8, 3);
    q.line("#c9c2dd", mx + 9, my - 13, mx + 7, my - 18, 2);
    [mx - 8, mx + 11].forEach((wx) => {
      q.disc("#241a32", wx, ground, 4.4);
      q.disc("#a9a2c4", wx, ground, 1.8);
      q.dot("#241a32", wx + Math.cos(turn(frame * 3) * TAU), ground + Math.sin(turn(frame * 3) * TAU));
    });
  });
});

/** Relógio da torre, com o tempo bem acelerado. */
const clock: Draw = (p, frame) => {
  const hand = (color: string, angle: number, length: number) => p.line(color, 7, 7, 7 + Math.sin(angle) * length, 7 - Math.cos(angle) * length);
  hand(INK, (frame / 48) * TAU, 4.4);
  hand("#d43c2a", (frame / 576) * TAU + 2, 3);
};

/** Os dois fachos do farol dão a volta: de lado alongam, de frente a lâmpada brilha. */
const beam: Draw = looped((p, frame) => {
  const angle = turn(frame) * Math.PI;
  const [reach, tilt] = [Math.cos(angle) * 96, Math.sin(angle)];
  [1, -1].forEach((side) => {
    const [x, y] = [100 + reach * side, 34 + tilt * side * 12];
    const spread = 7 + tilt * 9 + Math.abs(reach) * 0.09;
    p.poly("#ffe98a38", [[100, 33], [x, y - spread], [x, y + spread]]);
  });
  p.disc("#ffe98a40", 100, 33, 11 + tilt * 6);
  p.disc("#fff2b070", 100, 33, 5 + tilt * 4);
});

/** Janelas que acendem e apagam, letreiro de neon e a luz da antena. */
const neon: Draw = looped((p, frame) => {
  const towers = [[-8, 66, 20, 1], [16, 50, 19, 2], [-30, 42, 21, 0]];
  const [x, y] = [32, 86];
  towers.forEach(([dx, h, w, i]) => {
    for (let r = 6; r < h - 6; r += 7)
      for (let k = 2; k < w - 3; k += 5) {
        const seed = hash(k + i * 7, r + 50);
        if (seed < 0.5) continue;
        const on = (frame + Math.floor(seed * 97)) % LOOP < 20;
        p.rect(on ? (seed > 0.8 ? "#ff8ae0" : seed > 0.65 ? "#ffe08a" : "#5fe0ff") : "#170c38", x + dx + k, y - h + r, 3, 4);
        if (on) p.rect("#ffffff", x + dx + k, y - h + r);
      }
  });
  const pink = frame % 18 < 9;
  if (![3, 5].includes(frame)) {
    p.rect(pink ? "#ff8ae0" : "#5fe0ff", x + 19, y - 58, 14, 7);
    p.rect("#ffffff", x + 21, y - 56, pink ? 10 : 6);
    p.rect("#ffffff", x + 21, y - 54, pink ? 6 : 10);
  } else p.rect("#40298a", x + 19, y - 58, 14, 7);
  const beacon = frame % 12 < 5;
  if (beacon) p.disc("#ff6b8b50", x + 1, y - 81, 4);
  p.rect(beacon ? "#ffd0d8" : "#8c2a48", x, y - 82, 3, 3);
});

/** Cristal do santuário: flutua, olha em volta e tem um satélite em órbita. */
const crystal: Draw = looped((p, frame) => {
  const t = turn(frame) * TAU;
  const [x, y] = [24, 28 + Math.round(Math.sin(t) * 2)];
  const orbit = (from: number) => {
    for (let i = 0; i < 40; i++) {
      const a = from + (i / 40) * Math.PI;
      p.dot("#ffd44a", x + Math.cos(a) * 19, y + Math.sin(a) * 5);
    }
  };
  p.disc(frame % 18 < 9 ? "#5fe0ff1c" : "#5fe0ff2c", x, y, 21);
  orbit(Math.PI);
  p.part(INK, (q) => {
    q.poly(["#1a2a78", "#2c4cb8", "#4a80ea", "#7cb8ff", "#d8f4ff"], [[x, y - 19], [x + 13, y - 7], [x + 11, y + 9], [x, y + 18], [x - 11, y + 9], [x - 13, y - 7]]);
    q.line("#ffffff", x - 1, y - 17, x - 11, y - 7);
    if (frame > 32) return q.rect("#1a2a78", x - 7, y, 15, 1);
    const look = frame < 12 ? -2 : frame < 24 ? 2 : 0;
    q.ball(["#c4cdf0", "#ffffff"], x, y, 8, 6);
    q.disc("#8200da", x + look, y, 3.6);
    q.disc(INK, x + look, y, 1.6);
  });
  orbit(0);
  if (Math.sin(t) > -0.1) p.disc("#ffffff", x + Math.cos(t) * 19, y + Math.sin(t) * 5, 1.4);
});

const pennant = (color: string, shade: string, start: number): Draw =>
  looped((p, frame) => {
    for (let i = 0; i < 11; i++) {
      const wave = Math.sin(turn(frame) * 3 * TAU - i * 0.75 + start) * Math.min(1.6, i * 0.3);
      const half = 3.2 * (1 - i / 12);
      for (let j = Math.ceil(-half); j <= half; j++) p.dot(Math.cos(turn(frame) * 3 * TAU - i * 0.75 + start) > 0.3 ? shade : color, 1 + i, 6 + wave + j);
    }
    p.outline();
  });

/** Portão do castelo: a luz da próxima missão respira. */
const gate: Draw = looped((p, frame) => {
  const k = Math.sin(turn(frame) * 2 * TAU) * 0.5 + 0.5;
  p.disc("#ffe08a2c", 20, 20, 13 + k * 6);
  p.disc("#fff6c440", 20, 22, 6 + k * 4);
});

const fireflies: Draw = looped((p, frame) => {
  for (let i = 0; i < 11; i++) {
    const a = turn(frame) * TAU + i * 2.1;
    const x = 8 + hash(i, 3) * 134 + Math.cos(a) * 6;
    const y = 8 + hash(i, 8) * 74 + Math.sin(a * 2) * 4;
    const glow = Math.sin(a * 2 + i);
    if (glow < -0.3) continue;
    p.disc("#d8ff7a40", x, y, 2.4);
    p.dot(glow > 0.4 ? "#ffffff" : "#d8ff7a", x, y);
  }
});

const site = (index: number, dx: number, dy: number) => {
  const [x, y] = siteOf(index);
  return { x: x * DENSITY + dx, y: y * DENSITY + dy };
};
const keep = (dx: number, dy: number) => ({ x: CASTLE_SITE[0] * DENSITY + dx, y: CASTLE_SITE[1] * DENSITY + dy });
const flag = { width: 14, height: 13, fps: 12 };

/** Presos às construções. `x` e `y` são o canto de cima, à esquerda. */
export const actors: Actor[] = [
  { key: "village-smoke", width: 48, height: 48, ...site(0, 1, -90), fps: 8, draw: smoke([[8, 44, 0.9]], ["#ffffffd0", "#ffffffa8", "#f0ecff70", "#f0ecff38"]) },
  { key: "factory-smoke", width: 72, height: 64, ...site(2, 10, -114), fps: 9, draw: smoke([[22, 61, 1.3], [9, 49, 1.3]], ["#d9d2eef0", "#c9c2ddc8", "#b5aecb90", "#a9a2c450"]) },
  { key: "cog", width: 27, height: 27, ...site(2, -25, -49), fps: 10, draw: cog },
  { key: "bolt", width: 26, height: 28, ...site(1, -12, -60), fps: 8, draw: bolt, glow: true },
  { key: "scooter", width: 42, height: 32, ...site(1, 26, -20), fps: 10, draw: scooter },
  { key: "clock", width: 15, height: 15, ...site(4, -7, -55), fps: 4, draw: clock },
  { key: "beam", width: 201, height: 68, ...site(5, -100, -92), fps: 9, draw: beam, glow: true },
  { key: "neon", width: 70, height: 88, ...site(6, -32, -86), fps: 5, draw: neon, glow: true },
  { key: "crystal", width: 49, height: 54, ...site(7, -24, -69), fps: 9, draw: crystal, glow: true },
  { key: "gate", width: 41, height: 41, ...keep(-20, -28), fps: 6, draw: gate, glow: true },
  { key: "flag-university", ...flag, ...site(4, 0, -92), draw: pennant("#ff6b6b", "#c83c50", 0) },
  { key: "flag-keep", ...flag, ...keep(0, -116), draw: pennant("#ffd44a", "#e09a34", 1) },
  { key: "flag-west", ...flag, ...keep(-42, -90), draw: pennant("#ffd44a", "#e09a34", 2) },
  { key: "flag-east", ...flag, ...keep(43, -90), draw: pennant("#ffd44a", "#e09a34", 3) },
  { key: "fireflies", width: 150, height: 90, x: 580, y: 280, fps: 6, draw: fireflies, glow: true },
];
/** Só de noite. */
export const nightActors: Actor[] = [
  { key: "fireflies-green", width: 150, height: 90, x: 50, y: 300, fps: 6, draw: fireflies },
  { key: "fireflies-blue", width: 150, height: 90, x: 330, y: 290, fps: 6, draw: fireflies },
  { key: "fireflies-pines", width: 150, height: 90, x: 520, y: 70, fps: 6, draw: fireflies },
];

const gulls: Draw = looped((p, frame) =>
  ([[30, 10], [18, 5], [9, 14]] as const).forEach(([x, y], i) => {
    const wing = Math.round(Math.sin(turn(frame) * 4 * TAU + i * 1.4) * 2.4);
    p.part(INK, (q) => {
      q.line("#ffffff", x, y, x - 3, y - wing);
      q.line("#dfe4fa", x - 3, y - wing, x - 5, y - wing + 1);
      q.line("#ffffff", x, y, x + 3, y - wing);
      q.line("#dfe4fa", x + 3, y - wing, x + 5, y - wing + 1);
      q.rect("#ffffff", x - 1, y, 3, 2);
      q.dot("#ffb627", x + 2, y);
    });
  }),
);

/** `x` é o meio do casco e `y`, a linha d'água. */
export const paintBoat = (p: Pixels, x: number, y: number) => {
  p.part(INK, (q) => {
    q.rect("#6b4030", x - 1, y - 20, 1, 18);
    q.poly(["#c6bcd8", "#f4eef8", "#ffffff"], [[x + 1, y - 20], [x + 11, y - 5], [x + 1, y - 5]]);
    q.poly(["#8200da", "#c07eff"], [[x - 3, y - 16], [x - 3, y - 5], [x - 10, y - 5]]);
    q.poly(["#6b4030", "#a5744f", "#dca86e"], [[x - 12, y - 2], [x + 12, y - 2], [x + 8, y + 4], [x - 8, y + 4]]);
  });
};
const sailing: Draw = looped((p, frame) => {
  paintBoat(p, 16, 24 + Math.round(Math.sin(turn(frame) * 2 * TAU) * 0.8));
  for (let i = 0; i < 4; i++) p.rect(i % 2 ? "#b8d0ff" : "#ffffff", 1 + i * 8 - (frame % 6 > 2 ? 1 : 0), 28, 5);
});

const cloud = (seed: number): Draw => (p: Pixels) => {
  const puffs = [[20, 20, 11], [34, 15, 14], [50, 18, 12], [62, 22, 8]].map(([x, y, r], i) => [x, y + hash(seed, i) * 4, r * (0.85 + hash(i, seed) * 0.3)]);
  // A sombra cai no chão, longe da nuvem.
  puffs.forEach(([x, y, r]) => p.disc("#160b2838", x + 12, y + 40, r, r * 0.5));
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i]) p.data[i] = 0x38;
  p.part("#8d84c0", (q) => {
    puffs.forEach(([x, y, r]) => q.ball(["#a8a4dc", "#cfd0f4", "#eef0ff", "#ffffff"], x, y, r, r * 0.62));
  });
};

type Traveler = Omit<Actor, "x"> & { /** Segundos para cruzar o mapa. */ time: number; delay: number };
/** O barco fica à parte porque dá para tocar nele. */
export const boat: Traveler = { key: "boat", width: 32, height: 31, y: 384, fps: 8, draw: sailing, time: 80, delay: -22 };
/** Cruzam o mapa da esquerda para a direita, sem fim. */
export const travelers: Traveler[] = [
  { key: "cloud-high", width: 88, height: 72, y: 96, fps: 0, draw: cloud(3), time: 120, delay: -34 },
  { key: "cloud-low", width: 88, height: 72, y: 250, fps: 0, draw: cloud(11), time: 150, delay: -112 },
  { key: "gulls", width: 40, height: 20, y: 236, fps: 12, draw: gulls, time: 34, delay: -6 },
];
