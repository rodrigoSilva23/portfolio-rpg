import { hash, INK, type Pixels, type Ramp } from "./pixels";

/** Quadros por segundo dos golpes e os três tempos de cada um: soltar, acertar e terminar. */
export const FX = { fps: 24, launch: 10, impact: 20, end: 46 };
/** Onde o golpe nasce e onde acerta, em pixels da cena. */
export type Aim = { from: readonly [number, number]; to: readonly [number, number] };
type Effect = (p: Pixels, t: number, aim: Aim) => void;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
/** Progresso de 0 a 1 entre dois quadros. */
const span = (t: number, start: number, end: number) => clamp((t - start) / (end - start));
const flight = (t: number, delay = 0) => span(t, FX.launch + delay, FX.impact + delay);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Trajetória em arco, da mão ao alvo. */
const arc = ({ from, to }: Aim, k: number, height = 0): [number, number] => [mix(from[0], to[0], k), mix(from[1], to[1], k) - Math.sin(k * Math.PI) * height];

/** Altura das coisas que caem sobre o alvo, sem sair da cena. */
const above = (y: number) => Math.max(0, y - 100);

const violet = ["#ffffff", "#e6c8ff", "#c07eff", "#8200da"];
const gold = ["#ffffff", "#fff2b0", "#ffc53d", "#ff7a2e"];
const ice = ["#ffffff", "#c4f4ff", "#5fe0ff", "#2478bd"];
const green = ["#ffffff", "#d8ff9a", "#6ee07a", "#1f8a4c"];
const pink = ["#ffffff", "#ffd0ea", "#ff8ae0", "#c2338f"];

function glow(p: Pixels, x: number, y: number, r: number, colors: readonly string[]) {
  p.disc(`${colors[3]}55`, x, y, r * 1.5);
  p.disc(colors[2], x, y, r);
  p.disc(colors[1], x, y, r * 0.7);
  p.disc(colors[0], x, y, r * 0.4);
}
/** Faíscas que saltam do ponto e caem. */
function sparks(p: Pixels, x: number, y: number, age: number, colors: readonly string[], count = 26, force = 5, seed = 1) {
  if (age < 0 || age > 22) return;
  for (let i = 0; i < count; i++) {
    const life = 10 + hash(i, seed) * 12;
    if (age > life) continue;
    const angle = hash(seed, i * 3) * Math.PI * 2;
    const speed = force * (0.35 + hash(i * 7, seed + 2));
    const reach = (1 - 0.88 ** age) / 0.12;
    const size = age < life * 0.35 ? 3 : age < life * 0.7 ? 2 : 1;
    p.rect(colors[Math.min(3, Math.floor((age / life) * 4))], x + Math.cos(angle) * speed * reach, y + Math.sin(angle) * speed * reach + age * age * 0.09, size, size);
  }
}
/** Estrela do impacto, onda de choque e faíscas. */
function impact(p: Pixels, [x, y]: readonly [number, number], age: number, colors: readonly string[], size = 1, seed = 1) {
  if (age < 0) return;
  if (age < 5) {
    const r = (18 + age * 7) * size;
    for (const [color, k] of [[colors[2], 1], [colors[1], 0.72], [colors[0], 0.45]] as const) {
      const points = Array.from({ length: 16 }, (_, i): [number, number] => {
        const reach = r * k * (i % 2 ? 0.38 : i % 4 ? 0.72 : 1);
        return [x + Math.cos((i / 16) * Math.PI * 2 + age * 0.12) * reach, y + Math.sin((i / 16) * Math.PI * 2 + age * 0.12) * reach];
      });
      p.poly(color, points);
    }
  }
  if (age > 1 && age < 13) p.ring(colors[age < 6 ? 1 : age < 9 ? 2 : 3], x, y, (10 + age * 6) * size, (10 + age * 6) * size * 0.8, age < 7 ? 3 : 1);
  sparks(p, x, y, age, colors, Math.round(30 * size), 5.5 * size, seed);
}
/** Raio quebrado entre dois pontos. */
function lightning(p: Pixels, x0: number, y0: number, x1: number, y1: number, seed: number, colors: readonly string[], size = 5) {
  const steps = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14));
  const jag = (i: number) => (i === 0 || i === steps ? 0 : (hash(i, seed) - 0.5) * 20);
  const vertical = Math.abs(y1 - y0) > Math.abs(x1 - x0);
  const at = (i: number) => [mix(x0, x1, i / steps) + (vertical ? jag(i) : 0), mix(y0, y1, i / steps) + (vertical ? 0 : jag(i))];
  for (const [color, width] of [[colors[3], size + 2], [colors[2], size], [colors[0], Math.max(1, size - 3)]] as const)
    for (let i = 0; i < steps; i++) {
      const [[ax, ay], [bx, by]] = [at(i), at(i + 1)];
      p.line(color, ax, ay, bx, by, width);
    }
}

// Objetos dos golpes
/** Letra inventada, em 3x4 pontos. */
export function glyph(p: Pixels, x: number, y: number, seed: number, color: string, size = 1) {
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (hash(i + seed * 5, j + seed) > 0.42) p.rect(color, x + i * size, y + j * size, size, size);
}
function page(p: Pixels, x: number, y: number, w: number, h: number, accent: string) {
  p.rect(INK, x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2);
  p.rect("#f4f0ff", x - w / 2, y - h / 2, w, h);
  p.rect(accent, x - w / 2, y - h / 2, w, 5);
  ["#ff6b6b", "#ffd44a", "#6ee07a"].forEach((c, i) => p.rect(c, x - w / 2 + 2 + i * 3, y - h / 2 + 1, 2, 2));
  p.rect(`${accent}88`, x - w / 2 + 3, y - h / 2 + 8, w / 2 - 3, h - 12);
  for (let i = 0; i < 3; i++) p.rect("#8f87ab", x + 2, y - h / 2 + 9 + i * 4, w / 2 - 5 - (i % 2) * 3, 2);
}
function phone(p: Pixels, x: number, y: number, accent: string) {
  p.rect(INK, x - 8, y - 14, 17, 29);
  p.rect("#3d3a58", x - 7, y - 13, 15, 27);
  p.rect(accent, x - 5, y - 10, 11, 20);
  p.rect("#ffffff", x - 3, y - 7, 7, 4);
  p.rect("#ffffff99", x - 3, y - 1, 7, 2);
  p.rect("#ffffff99", x - 3, y + 3, 5, 2);
  p.rect("#ffffff", x - 1, y + 11, 3);
}
function cylinder(p: Pixels, x: number, y: number, r: number, h: number, ramp: Ramp) {
  p.part(INK, (q) => {
    for (let j = 0; j < h; j++) for (let i = -r; i <= r; i++) q.tone(ramp, 0.75 - ((i + r) / (r * 2)) * 0.6 - (j % Math.round(h / 3) === 0 ? 0.35 : 0), x + i, y - h / 2 + j + Math.sqrt(1 - (i / r) ** 2) * r * 0.35);
    q.disc(ramp[ramp.length - 1], x, y - h / 2, r, r * 0.35);
    q.disc(ramp[ramp.length - 2], x, y - h / 2, r - 3, r * 0.35 - 1.5);
  });
}
function cube(p: Pixels, x: number, y: number, r: number, [light, base, dark]: readonly [string, string, string]) {
  p.poly(INK, [[x, y - r - 2], [x + r + 2, y - r / 2 - 1], [x + r + 2, y + r / 2 + 1], [x, y + r + 2], [x - r - 2, y + r / 2 + 1], [x - r - 2, y - r / 2 - 1]]);
  p.poly(light, [[x, y - r], [x + r, y - r / 2], [x, y], [x - r, y - r / 2]]);
  p.poly(base, [[x - r, y - r / 2], [x, y], [x, y + r], [x - r, y + r / 2]]);
  p.poly(dark, [[x + r, y - r / 2], [x + r, y + r / 2], [x, y + r], [x, y]]);
}
function document(p: Pixels, x: number, y: number, checked: boolean) {
  p.rect(INK, x - 10, y - 13, 21, 27);
  p.rect("#f7f3e6", x - 9, y - 12, 19, 25);
  p.poly("#c9c0a8", [[x + 4, y - 12], [x + 9, y - 7], [x + 4, y - 7]]);
  for (let i = 0; i < 4; i++) p.rect("#8f87ab", x - 6, y - 6 + i * 4, i % 2 ? 8 : 12, 2);
  if (checked) check(p, x + 4, y + 7, 5, "#1f9a52");
}
function check(p: Pixels, x: number, y: number, r: number, color: string) {
  p.line(color, x - r, y, x - r * 0.25, y + r * 0.75, Math.max(2, r / 2.5));
  p.line(color, x - r * 0.25, y + r * 0.75, x + r, y - r * 0.8, Math.max(2, r / 2.5));
}
const cubes = {
  violet: ["#e6c8ff", "#a35cf0", "#6a22b8"],
  green: ["#d8ff9a", "#5fc04a", "#2c7a34"],
  blue: ["#c4f4ff", "#3fa8e0", "#1f5fa8"],
  gold: ["#fff2b0", "#ffb627", "#c8741e"],
  red: ["#ffd0b8", "#f0623a", "#a82424"],
} as const;

/** Golpes do protagonista. `bosses.json` escolhe um deles em cada `move.fx`. */
const moves = {
  /** Janelas de navegador voam em sequência. */
  pages(p, t, aim) {
    ["#8200da", "#2f7de0", "#d8437a"].forEach((accent, i) => {
      const k = span(t, FX.launch - 2 + i * 3, FX.impact + i * 4);
      if (k <= 0 || k >= 1) return;
      const [x, y] = arc(aim, k ** 1.4, 46 - i * 26);
      for (let g = 3; g; g--) {
        const [gx, gy] = arc(aim, Math.max(0, k ** 1.4 - g * 0.06), 46 - i * 26);
        p.rect(`${accent}${["66", "44", "22"][g - 1]}`, gx - 14, gy - 10, 28, 20);
      }
      page(p, x, y, Math.round(24 + k * 12), Math.round(18 + k * 9), accent);
    });
    [0, 4, 8].forEach((d, i) => impact(p, [aim.to[0] + (i - 1) * 16, aim.to[1] + [0, -16, 12][i]], t - FX.impact - d, violet, 0.75, i + 1));
  },
  /** Relâmpagos caem do alto. */
  bolt(p, t, aim) {
    const [x, y] = aim.to;
    const cloud = span(t, 2, FX.launch) - span(t, 34, 44);
    if (cloud > 0) [[-26, 0, 13], [-8, -6, 17], [14, -4, 16], [32, 1, 11]].forEach(([dx, dy, r]) => p.ball(["#2a2148", "#43366e", "#645596", "#9184c4"], x + dx, above(y) + 18 + dy, r * cloud, r * 0.6 * cloud));
    [FX.impact - 2, FX.impact + 4, FX.impact + 10].forEach((start, i) => {
      if (t >= start && t < start + 5) lightning(p, x + (i - 1) * 22, above(y) + 22, x + (i - 1) * 9, y + 8, i * 5 + (t >> 1), gold, 6 - (t - start));
      impact(p, [x + (i - 1) * 9, y + 8], t - start - 1, gold, 0.75, i + 3);
    });
  },
  /** Foguete com rastro de fumaça. */
  rocket(p, t, aim) {
    const k = span(t, FX.launch - 2, FX.impact) ** 1.8;
    for (let i = 0; i < 22; i++) {
      const born = i / 22;
      const age = k - born;
      if (age <= 0 || t > 40) continue;
      const [x, y] = arc(aim, born, 50);
      const fade = t > 28 ? (t - 28) / 3 : 0;
      p.disc(age < 0.1 ? "#ffc53d" : age < 0.2 ? "#ff7a2e" : i % 2 ? "#8f87ab" : "#b9b2cf", x + (hash(i, 2) - 0.5) * 8, y + (hash(i, 5) - 0.5) * 8 + age * 6, Math.max(0, 3 + age * 7 - fade));
    }
    if (t >= FX.launch - 2 && t < FX.impact) {
      const [x, y] = arc(aim, k, 50);
      const [nx, ny] = arc(aim, Math.min(1, k + 0.02), 50);
      const a = Math.atan2(ny - y, nx - x);
      const at = (u: number, v: number): [number, number] => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
      p.part(INK, (q) => {
        q.poly("#e0342a", [at(-14, -10), at(-3, -5), at(-3, 5), at(-14, 10)]);
        q.limb(["#8f87ab", "#c9c2dd", "#f4f0ff", "#ffffff"], [[...at(-10, 0), 5], [...at(6, 0), 6.5], [...at(13, 0), 4]]);
        q.limb(["#a82424", "#e0342a", "#ff8a6a"], [[...at(13, 0), 4.5], [...at(20, 0), 0.8]]);
        q.disc("#2478bd", ...at(4, 0), 3);
        q.disc("#c4f4ff", ...at(3.4, -0.6), 1.4);
      });
    }
    impact(p, aim.to, t - FX.impact, gold, 1.5, 4);
    sparks(p, aim.to[0], aim.to[1], t - FX.impact - 4, pink, 24, 7, 9);
  },
  /** Blocos se empilham no ar e desabam. */
  blocks(p, t, aim) {
    const [x, y] = aim.to;
    const tones = [cubes.red, cubes.gold, cubes.violet, cubes.blue, cubes.green, cubes.red, cubes.gold];
    tones.forEach((tone, i) => {
      const row = i < 3 ? 0 : i < 5 ? 1 : 2;
      const goal: [number, number] = [x + [-24, 0, 24, -12, 12, 0, 0][i], above(y) + 56 - row * 14 - (i === 6 ? 14 : 0)];
      const build = span(t, 2 + i, 8 + i);
      const drop = span(t, FX.impact - 5 + (i % 3), FX.impact + (i % 3)) ** 2;
      if (build <= 0 || drop >= 1) return;
      cube(p, mix(aim.from[0], goal[0], build), mix(mix(aim.from[1], goal[1], build) - Math.sin(build * Math.PI) * 26, y, drop), 12, tone);
    });
    [0, 1, 2].forEach((i) => impact(p, [x + (i - 1) * 22, y + 4], t - FX.impact - i, gold, 0.85, i + 6));
    // Pedaços que quicam
    const age = t - FX.impact;
    if (age > 0 && age < 24) tones.forEach((tone, i) => cube(p, x + (i - 3) * age * 1.5, y - Math.abs(Math.sin(age * 0.2 + i)) * (26 - age) + age * 1.6, 5, tone));
  },
  /** Celulares mergulham do alto. */
  phones(p, t, aim) {
    const [x, y] = aim.to;
    [0, 1, 2, 3].forEach((i) => {
      const rise = span(t, 6 + i, 13 + i);
      const dive = span(t, FX.impact - 6 + i * 3, FX.impact + i * 3) ** 2;
      if (rise <= 0 || dive >= 1) return;
      const top: [number, number] = [x - 74 + i * 26, above(y) + 26 + (i % 2) * 8];
      const px = mix(mix(aim.from[0], top[0], rise), x + (i - 1.5) * 13, dive);
      const py = mix(mix(aim.from[1], top[1], rise), y, dive);
      if (dive > 0) for (let g = 1; g < 5; g++) p.rect(`#5fe0ff${["88", "66", "44", "22"][g - 1]}`, px - 6 - g * 5, py - 10 - g * 8, 12, 12);
      phone(p, px, py, ["#2f9ae0", "#6ee07a", "#ff8ae0", "#ffb627"][i]);
    });
    [0, 3, 6, 9].forEach((d, i) => impact(p, [x + (i - 1.5) * 13, y], t - FX.impact - d, ice, 0.75, i + 2));
  },
  /** Banco de dados que dispara um feixe de registros. */
  data(p, t, aim) {
    const [fx, fy] = aim.from;
    const [x, y] = aim.to;
    const grow = span(t, 2, FX.launch) - span(t, 36, 44);
    if (grow > 0) cylinder(p, fx + 14, fy - 4, Math.max(2, Math.round(15 * grow)), Math.max(3, Math.round(32 * grow)), ["#123a66", "#1d5c9a", "#2f8ad0", "#6cc4f4", "#c4f4ff"]);
    const reach = flight(t, -2);
    if (t < 34 && reach > 0) {
      const end = mix(fx + 30, x, reach);
      const slope = (y - fy + 4) / (x - fx - 30);
      const thick = t > 28 ? 34 - t : 6 + (t % 4 < 2 ? 1 : 0);
      for (let px = fx + 30; px < end; px += 2) {
        const py = fy - 4 + (px - fx - 30) * slope;
        p.rect("#1d5c9a88", px, py - thick - 3, 2, thick * 2 + 6);
        p.rect("#2f8ad0", px, py - thick, 2, thick * 2);
        p.rect("#c4f4ff", px, py - thick / 2, 2, thick);
        if ((px + t * 7) % 22 < 9) p.rect("#ffffff", px, py - 3 + (Math.floor(px / 22) % 3) * 2, 2, 2);
      }
    }
    [0, 5, 10].forEach((d, i) => impact(p, [x, y + (i - 1) * 8], t - FX.impact + 2 - d, ice, 0.9, i + 1));
  },
  /** Linhas de diff e três cortes. */
  slash(p, t, aim) {
    const [x, y] = aim.to;
    // Varredura que marca as linhas
    const scan = span(t, 4, FX.impact - 3);
    if (scan > 0 && t < FX.impact + 4)
      for (let i = 0; i < 9; i++) {
        if (i / 9 > scan) break;
        const add = [1, 0, 1, 1, 0, 1, 0, 1, 1][i];
        p.rect(add ? "#6ee07a99" : "#ff6b6b99", x - 58, y - 50 + i * 12, 116 - (i % 3) * 22, 8);
        p.rect("#ffffff", x - 54, y - 47 + i * 12, 6, 2);
        if (add) p.rect("#ffffff", x - 52, y - 49 + i * 12, 2, 6);
      }
    if (scan > 0 && scan < 1) p.rect("#ffffff", x - 62, y - 52 + scan * 108, 124, 2);
    ([[-1, 0], [1, 5], [-0.2, 10]] as const).forEach(([tilt, delay], i) => {
      const age = t - FX.impact - delay + 1;
      if (age < 0 || age > 7) return;
      const [head, tail] = [span(age, 0, 3), span(age, 2, 7)];
      const at = (k: number): [number, number] => [x + mix(-66, 66, k) * (i === 1 ? -1 : 1), y + mix(-52, 52, k) * (i === 2 ? 0.2 : Math.abs(tilt))];
      const [[ax, ay], [bx, by]] = [at(tail), at(head)];
      const w = 7 * (1 - Math.abs(tail - 0.4));
      p.poly("#6ee07a", [[ax, ay], [(ax + bx) / 2 + w, (ay + by) / 2 - w], [bx, by], [(ax + bx) / 2 - w, (ay + by) / 2 + w]]);
      p.poly("#ffffff", [[ax, ay], [(ax + bx) / 2 + w / 2, (ay + by) / 2 - w / 2], [bx, by], [(ax + bx) / 2 - w / 2, (ay + by) / 2 + w / 2]]);
    });
    [0, 5, 10].forEach((d, i) => sparks(p, x, y, t - FX.impact - d, green, 20, 6, i + 1));
  },
  /** Cartões de quadro kanban giram como shurikens. */
  cards(p, t, aim) {
    ["#ffd44a", "#ff8ae0", "#5fe0ff", "#6ee07a", "#ffb627"].forEach((color, i) => {
      const k = span(t, FX.launch - 3 + i * 2, FX.impact + i * 2);
      if (k <= 0 || k >= 1) return;
      const [x, y] = arc(aim, k, 60 - i * 28);
      const a = t * 0.7 + i;
      const at = (u: number, v: number): [number, number] => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
      p.poly(INK, [at(-11, -10), at(11, -10), at(11, 10), at(-11, 10)]);
      p.poly(color, [at(-9, -8), at(9, -8), at(9, 8), at(-9, 8)]);
      p.line("#00000066", ...at(-5, -3), ...at(5, -3), 2);
      p.line("#00000066", ...at(-5, 2), ...at(2, 2), 2);
    });
    [0, 2, 4, 6, 8].forEach((d, i) => impact(p, [aim.to[0] + (hash(i, 1) - 0.5) * 50, aim.to[1] + (hash(i, 8) - 0.5) * 46], t - FX.impact - d, i % 2 ? pink : gold, 0.6, i + 1));
  },
  /** Corrente que prende o alvo e descarrega energia. */
  links(p, t, aim) {
    const [x, y] = aim.to;
    const reach = flight(t, -3);
    const close = span(t, FX.impact - 3, FX.impact + 1);
    if (reach > 0 && t < 38) {
      const count = 13;
      for (let i = 0; i < count * reach; i++) {
        const k = i / count;
        const [lx, ly] = [mix(aim.from[0], x - 50, k), mix(aim.from[1], y, k) + Math.sin(k * Math.PI) * 14 * (1 - close)];
        const lit = t > FX.impact && (i - t) % 4 === 0;
        p.ring(INK, lx, ly, i % 2 ? 3 : 7, 4, 4);
        p.ring(lit ? "#ffffff" : i % 2 ? "#a35cf0" : "#c07eff", lx + 1, ly + 1, i % 2 ? 3 : 7, 4, 2);
      }
    }
    if (close > 0 && t < 40)
      [-24, 0, 24].forEach((dy, i) => {
        const r = mix(92, 54, close) - (i === 1 ? 0 : 6);
        p.ring("#5a1aa0", x, y + dy, r, r * 0.26, 5);
        p.ring((t + i) % 4 < 2 ? "#ffffff" : "#c07eff", x + 1, y + dy + 1, r, r * 0.26, 2);
      });
    if (t > FX.impact && t < 36 && t % 3) lightning(p, x - 48, y + (hash(t, 1) - 0.5) * 60, x + 48, y + (hash(t, 2) - 0.5) * 60, t, violet, 4);
    [0, 6, 12].forEach((d, i) => impact(p, [x + (i - 1) * 18, y], t - FX.impact - d, violet, 0.8, i + 1));
  },
  /** Vários serviços pequenos cercam o alvo e atacam juntos. */
  swarm(p, t, aim) {
    const [x, y] = aim.to;
    const tones = [cubes.green, cubes.blue, cubes.violet, cubes.gold, cubes.red, cubes.blue, cubes.green, cubes.violet];
    const spots = tones.map((_, i): [number, number] => {
      const a = (i / 8) * Math.PI * 2 + t * 0.14;
      const spread = span(t, 5 + i * 0.5, 14 + i * 0.5);
      const rush = span(t, FX.impact - 4 + i, FX.impact + i) ** 2;
      const r = 72 * (1 - rush);
      return [mix(aim.from[0], x + Math.cos(a) * r, spread), mix(aim.from[1], y + Math.sin(a) * r * 0.72, spread)];
    });
    const linked = t > 13 && t < FX.impact;
    if (linked) spots.forEach(([ax, ay], i) => p.line("#8fe04a88", ax, ay, ...spots[(i + 1) % 8], 2));
    tones.forEach((tone, i) => t > 5 && t < FX.impact + i && cube(p, ...spots[i], 8, tone));
    tones.forEach((_, i) => impact(p, [x + (hash(i, 4) - 0.5) * 56, y + (hash(i, 6) - 0.5) * 50], t - FX.impact - i, [green, ice, violet, gold][i % 4], 0.5, i + 1));
  },
  /** Fluxo contínuo de eventos em ondas. */
  stream(p, t, aim) {
    const [fx, fy] = aim.from;
    const [x, y] = aim.to;
    const [head, tail] = [span(t, FX.launch - 3, FX.impact), span(t, 30, 40)];
    [ice, violet, green].forEach((colors, lane) => {
      for (let k = tail; k < head; k += 0.008) {
        const wave = Math.sin(k * 15 - t * 0.6 + lane * 2.1) * 15 * Math.sin(Math.min(1, k * 1.2) * Math.PI);
        p.rect(colors[3], mix(fx, x, k) - 1, mix(fy, y, k) + wave - 1, 4, 5);
        p.rect(colors[2], mix(fx, x, k), mix(fy, y, k) + wave, 3, 3);
      }
      for (let i = 0; i < 9; i++) {
        const k = (i / 9 + t * 0.035) % 1;
        if (k > head || k < tail) continue;
        const wave = Math.sin(k * 15 - t * 0.6 + lane * 2.1) * 15 * Math.sin(Math.min(1, k * 1.2) * Math.PI);
        glow(p, mix(fx, x, k), mix(fy, y, k) + wave, 4, colors);
      }
    });
    for (let i = 0; i < 5; i++) impact(p, [x + (hash(i, 3) - 0.5) * 34, y + (hash(i, 9) - 0.5) * 40], t - FX.impact - i * 3, [ice, violet, green][i % 3], 0.6, i + 1);
  },
  /** Chaves de JSON abrem e soltam um raio. */
  beam(p, t, aim) {
    const [fx, fy] = aim.from;
    const [x, y] = aim.to;
    const open = span(t, 3, FX.launch) - span(t, 34, 40);
    const brace = (bx: number, side: number, color: string, grow: number) => {
      const h = 22 * grow;
      p.line(color, bx, fy - h, bx - side * 5, fy - h + 3, 3);
      p.line(color, bx - side * 5, fy - h + 3, bx - side * 5, fy - 4, 3);
      p.line(color, bx - side * 5, fy - 4, bx - side * 10, fy, 3);
      p.line(color, bx - side * 10, fy, bx - side * 5, fy + 4, 3);
      p.line(color, bx - side * 5, fy + 4, bx - side * 5, fy + h - 3, 3);
      p.line(color, bx - side * 5, fy + h - 3, bx, fy + h, 3);
    };
    const reach = flight(t, -2);
    if (reach > 0 && t < 36) {
      const thick = t > 29 ? Math.max(1, 36 - t) : 7;
      const end = mix(fx + 26, x, reach);
      for (let px = fx + 26; px < end; px++) {
        const py = mix(fy, y, (px - fx - 26) / (x - fx - 26));
        const pulse = Math.sin(px * 0.16 - t * 1.1) * 2.4;
        const w = Math.round(thick + pulse);
        p.rect("#ff7a2e77", px, py - w - 4, 1, w * 2 + 8);
        p.rect("#ffb627", px, py - w, 1, w * 2);
        p.rect("#fff2b0", px, py - w * 0.6, 1, Math.round(w * 1.2));
        p.rect("#ffffff", px, py - w * 0.25, 1, Math.max(1, Math.round(w * 0.5)));
      }
      glow(p, end, mix(fy, y, reach), 13, gold);
    }
    if (open > 0) {
      brace(fx + 18, 1, INK, open);
      brace(fx + 17, 1, "#ffe08a", open);
      brace(fx + 32, -1, INK, open);
      brace(fx + 31, -1, "#ffe08a", open);
      glow(p, fx + 24, fy, 5 + open * 4 + (t % 3), gold);
    }
    [0, 5, 10].forEach((d, i) => impact(p, [x, y + (i - 1) * 10], t - FX.impact + 1 - d, gold, 0.95, i + 1));
  },
  /** Relógio: cada badalada é uma onda de choque. */
  clock(p, t, aim) {
    const [x, y] = aim.to;
    const show = span(t, 3, FX.launch) - span(t, 38, 45);
    const cy = Math.max(34, y - 62);
    [0, 7, 14].forEach((d, i) => {
      const age = t - FX.impact - d;
      if (age >= 0 && age < 9) p.rect(`#ffe08a${["cc", "aa", "88", "66", "44", "33", "22", "22", "11"][age]}`, x - 9 + age / 2, cy, 18 - age, y - cy);
      if (age >= 0 && age < 14) [0, 7].forEach((gap) => age * 6 - gap > 0 && p.ring(gold[Math.min(3, Math.floor(age / 4))], x, y + 6, 8 + age * 6 - gap, (8 + age * 6 - gap) * 0.4, 3));
      sparks(p, x, y, age, gold, 22, 6, i + 2);
    });
    if (show <= 0) return;
    const r = Math.max(2, 25 * show);
    p.disc(INK, x, cy, r + 2);
    p.ball(["#8a5a1c", "#c48a24", "#f0b93a", "#ffdf72", "#fff6c4"], x, cy, r, r);
    p.disc("#1b0f3a", x, cy, r * 0.8);
    p.disc("#fbf6ff", x, cy, r * 0.74);
    for (let i = 0; i < 12; i++) p.rect("#43366e", x + Math.sin((i / 12) * 6.283) * r * 0.62, cy - Math.cos((i / 12) * 6.283) * r * 0.62, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    // O ponteiro dá um salto a cada badalada
    const beat = t < FX.impact ? span(t, FX.launch, FX.impact) * 3 : 3 + Math.floor((t - FX.impact) / 7) * 0.33;
    p.line("#8200da", x, cy, x + Math.sin(beat * 6.283) * r * 0.58, cy - Math.cos(beat * 6.283) * r * 0.58, 2);
    p.line(INK, x, cy, x + Math.sin(beat * 0.52) * r * 0.4, cy - Math.cos(beat * 0.52) * r * 0.4, 3);
    p.disc("#d8437a", x, cy, 2);
  },
  /** Teia que cobre o alvo e puxa os dados de volta. */
  web(p, t, aim) {
    const [x, y] = aim.to;
    const cast = flight(t, -2);
    const pull = span(t, FX.impact + 4, 42);
    if (cast > 0 && t < 40) {
      const [hx, hy] = arc(aim, cast, 30);
      p.line("#ffffff", ...aim.from, hx, hy, 2);
      const r = 62 * span(t, FX.impact - 4, FX.impact + 2) * (1 - pull * 0.25);
      if (r > 2) {
        for (let i = 0; i < 10; i++) p.line("#e6f8ffcc", x, y, x + Math.cos((i / 10) * 6.283) * r, y + Math.sin((i / 10) * 6.283) * r * 0.9, 1);
        [0.35, 0.65, 0.95].forEach((k) => {
          for (let i = 0; i < 10; i++) {
            const at = (n: number): [number, number] => [x + Math.cos((n / 10) * 6.283) * r * k, y + Math.sin((n / 10) * 6.283) * r * k * 0.9];
            p.line("#c4f4ff", ...at(i), ...at(i + 1), k > 0.9 ? 2 : 1);
          }
        });
      }
    }
    // Registros arrancados seguem pelo fio até a mão
    for (let i = 0; i < 16; i++) {
      const k = clamp(pull * 1.9 - hash(i, 3) * 0.9);
      if (k <= 0 || k >= 1) continue;
      const [px, py] = arc(aim, 1 - k, 24 + (hash(i, 5) - 0.5) * 60);
      p.rect(INK, px - 4, py - 3, 10, 8);
      p.rect(["#6ee07a", "#5fe0ff", "#ffe08a", "#ff8ae0"][i % 4], px - 3, py - 2, 8, 6);
      p.rect("#ffffff", px - 1, py, 4, 1);
    }
    impact(p, aim.to, t - FX.impact, ice, 1, 3);
    impact(p, [x, y - 10], t - FX.impact - 8, green, 0.8, 5);
  },
  /** Documentos são conferidos no ar; o carimbo dá o golpe. */
  check(p, t, aim) {
    const [x, y] = aim.to;
    for (let i = 0; i < 5; i++) {
      const k = span(t, 5 + i, 14 + i);
      const drop = span(t, FX.impact - 4 + i, FX.impact + i) ** 2;
      if (k <= 0 || drop >= 1) continue;
      const a = Math.PI * (1.12 + i * 0.19);
      const [px, py] = [x + Math.cos(a) * 80, y + Math.sin(a) * 66];
      document(p, mix(mix(aim.from[0], px, k), x, drop), mix(mix(aim.from[1], py, k) - Math.sin(k * Math.PI) * 14, y, drop), t > 13 + i);
    }
    const stamp = span(t, FX.impact + 2, FX.impact + 7);
    if (stamp > 0 && t < 44) {
      const r = mix(74, 34, stamp);
      const alpha = t > 38 ? "88" : "";
      p.ring(`#0f5a30${alpha}`, x, y, r, r, 7);
      p.ring(`#6ee07a${alpha}`, x + 1, y + 1, r, r, 4);
      check(p, x + 1, y + 2, r * 0.62, `#0f5a30${alpha}`);
      check(p, x, y, r * 0.6, `#d8ff9a${alpha}`);
    }
    impact(p, aim.to, t - FX.impact, gold, 0.7, 2);
    impact(p, aim.to, t - FX.impact - 7, green, 1.2, 7);
  },
  /** OCR: o laser lê as páginas e as letras viram golpe. */
  scan(p, t, aim) {
    const [x, y] = aim.to;
    const [px, py] = [mix(aim.from[0], x, 0.42), above(y) + 74];
    const show = span(t, 2, FX.launch - 2) - span(t, 34, 42);
    if (show > 0) {
      const h = Math.round(64 * show);
      p.rect(INK, px - 25, py - h / 2 - 1, 51, h + 2);
      p.rect("#f7f3e6", px - 24, py - h / 2, 49, h);
      const read = span(t, 6, FX.impact + 6);
      for (let i = 0; i < 9 && i * 7 + 6 < h; i++) p.rect(i / 9 < read ? "#1f9a52" : "#b5aecb", px - 19, py - h / 2 + 6 + i * 7, [38, 30, 36, 24, 38, 33, 38, 28, 18][i], 3);
      if (read < 1) {
        const line = py - h / 2 + read * h;
        p.rect("#6ee07a55", px - 34, line - 7, 69, 14);
        p.rect("#6ee07a", px - 34, line - 1, 69, 3);
        p.rect("#ffffff", px - 30, line, 61);
      }
      // Par de olhos em estrela: a análise
      const pulse = 4 + Math.sin(t * 0.7) * 2;
      [[px + 34, py - h / 2, "#5fe0ff"], [px - 32, py + h / 2 - 6, "#c07eff"]].forEach(([sx, sy, color]) => {
        const [cx, cy, r] = [Number(sx), Number(sy), 7 + pulse];
        p.poly(String(color), [[cx, cy - r], [cx + 2, cy - 2], [cx + r, cy], [cx + 2, cy + 2], [cx, cy + r], [cx - 2, cy + 2], [cx - r, cy], [cx - 2, cy - 2]]);
        p.rect("#ffffff", cx - 1, cy - 1, 3, 3);
      });
    }
    for (let i = 0; i < 34; i++) {
      const k = span(t, 9 + i * 0.6, FX.impact + i * 0.6);
      if (k <= 0 || k >= 1) continue;
      const [cx, cy] = [mix(px + 20, x, k), mix(py - 26 + (i % 9) * 6, y + (hash(i, 2) - 0.5) * 50, k) - Math.sin(k * Math.PI) * 14];
      glyph(p, cx, cy, i, ["#6ee07a", "#ffffff", "#5fe0ff", "#ffe08a"][i % 4], 2);
    }
    [0, 5, 10, 15].forEach((d, i) => impact(p, [x + (hash(i, 3) - 0.5) * 44, y + (hash(i, 7) - 0.5) * 44], t - FX.impact - d, i % 2 ? ice : green, 0.75, i + 1));
  },
  /** RAG: trechos de livros alimentam o balão, que responde com um raio. */
  rag(p, t, aim) {
    const [x, y] = aim.to;
    const [bx, by] = [aim.from[0] + 34, aim.from[1] - 46];
    const tones = ["#d8437a", "#2f7de0", "#1f9a52", "#ffb627", "#8200da", "#2f7de0"];
    tones.forEach((tone, i) => {
      const k = span(t, 1 + i * 1.3, 10 + i * 1.3);
      if (k <= 0 || k >= 1) return;
      const a = Math.PI * (0.75 + i * 0.3);
      const [cx, cy] = [mix(bx + Math.cos(a) * 92, bx, k), mix(by + Math.sin(a) * 70, by, k)];
      p.rect(INK, cx - 10, cy - 8, 20, 16);
      p.rect(tone, cx - 9, cy - 7, 18, 14);
      p.rect("#fffbe8", cx - 6, cy - 5, 13, 10);
      p.rect(tone, cx - 4, cy - 3, 9, 1);
      p.rect(tone, cx - 4, cy, 6, 1);
    });
    const grow = span(t, 3, 17) - span(t, 36, 43);
    if (grow > 0) {
      const [w, h] = [Math.round(18 + 34 * grow), Math.round(12 + 22 * grow)];
      p.part(INK, (q) => {
        q.ball(["#5a1aa0", "#8200da", "#a35cf0", "#c07eff", "#e6c8ff"], bx, by, w / 2, h / 2, undefined, 5);
        q.poly("#8200da", [[bx - 12, by + h / 2 - 2], [bx - 2, by + h / 2 - 2], [bx - 16, by + h / 2 + 9]]);
      });
      [-1, 0, 1].forEach((d) => p.disc("#ffffff", bx + d * 11, by - Math.max(0, Math.sin(t * 0.8 - d)) * 4, 3));
    }
    const [head, tail] = [span(t, 15, FX.impact), span(t, 30, 38)];
    for (let k = tail; k < head; k += 0.006) {
      const [cx, cy] = [mix(bx + 24, x, k), mix(by, y, k)];
      const wave = Math.sin(k * 16 - t * 0.9) * 5;
      p.rect("#5a1aa088", cx, cy - 9, 2, 18);
      p.rect("#c07eff", cx, cy - 5 + wave * 0.4, 2, 10);
      p.rect("#ffffff", cx, cy - 1 + wave, 2, 3);
      p.rect("#5fe0ff", cx, cy - 1 - wave, 2, 2);
    }
    [0, 4, 8, 12].forEach((d, i) => impact(p, [x, y + (i - 1.5) * 8], t - FX.impact - d, i % 2 ? ice : violet, 0.95, i + 1));
  },
  /** Três energias se juntam numa só: o golpe final. */
  fusion(p, t, aim) {
    const [fx, fy] = [aim.from[0] + 20, aim.from[1] - 34];
    const join = span(t, 3, FX.launch + 3);
    if (t > 1 && join < 1)
      [gold, ice, pink].forEach((colors, i) => {
        const a = (i / 3) * 6.283 + t * 0.5;
        const r = 44 * (1 - join);
        for (let g = 3; g >= 0; g--) glow(p, fx + Math.cos(a - g * 0.22) * r, fy + Math.sin(a - g * 0.22) * r, 7 - g * 1.6, colors);
      });
    const k = span(t, FX.launch + 3, FX.impact) ** 1.6;
    if (join >= 1 && t < FX.impact) {
      for (let g = 5; g >= 0; g--) {
        const s = Math.max(0, k - g * 0.07);
        glow(p, mix(fx, aim.to[0], s), mix(fy, aim.to[1], s), 17 - g * 2.4, [gold, ice, pink][g % 3]);
      }
      const [x, y] = [mix(fx, aim.to[0], k), mix(fy, aim.to[1], k)];
      p.ring("#ffffff", x, y, 23, 9, 2);
      p.ring("#ffe08a", x, y, 9, 23, 2);
    }
    const age = t - FX.impact;
    if (age >= 0 && age < 16)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283 + 0.13;
        const [near, far] = [age * 5, 34 + age * 8];
        p.line([gold, ice, pink][i % 3][age < 8 ? 1 : 2], aim.to[0] + Math.cos(a) * near, aim.to[1] + Math.sin(a) * near, aim.to[0] + Math.cos(a) * far, aim.to[1] + Math.sin(a) * far, age < 8 ? 3 : 1);
      }
    [gold, ice, pink].forEach((colors, i) => impact(p, aim.to, age - i * 4, colors, 1.5 - i * 0.25, i + 1));
  },
} satisfies Record<string, Effect>;
export type MoveFx = keyof typeof moves;
export const moveEffects: Record<string, Effect> = moves;

/** O dragão completa o golpe: sopra uma bola de fogo logo depois do impacto. */
export const PET = { launch: 21, impact: 32, end: 56 };
export const petFire: Effect = (p, t, aim) => {
  const k = span(t, PET.launch, PET.impact);
  if (k > 0 && k < 1) {
    for (let g = 7; g >= 0; g--) {
      const [x, y] = arc(aim, Math.max(0, k - g * 0.045), 22);
      p.disc(g > 5 ? "#a8242488" : g > 3 ? "#ff7a2e" : g > 1 ? "#ffc53d" : "#fff2b0", x + (hash(g, t) - 0.5) * 5, y + (hash(t, g) - 0.5) * 5, 10 - g);
    }
    const [x, y] = arc(aim, k, 22);
    p.disc("#ffffff", x, y, 4.5);
  }
  impact(p, aim.to, t - PET.impact, gold, 1, 8);
};
/** O dragão abre as asas de fogo e apara o ataque. */
export const petGuard: Effect = (p, t, { to: [x, y] }) => {
  const k = span(t, FX.impact - 6, FX.impact) - span(t, FX.impact + 10, FX.impact + 18);
  if (k <= 0) return;
  for (let i = -9; i <= 9; i++) {
    const a = (i / 9) * 1.15;
    const r = 34 * k + (hash(i, t >> 1) - 0.5) * 4;
    p.disc(i % 2 ? "#ff7a2e" : "#ffc53d", x + Math.cos(a) * r, y + Math.sin(a) * r * 1.15, 4);
    p.disc("#fff2b0", x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3) * 1.15, 2);
  }
};

/** Ataque de cada boss, da boca dele até o protagonista. As chaves são ids de `skills.json`. */
export const bossEffects: Record<string, Effect> = {
  /** Orbes que se repetem sem parar. */
  react(p, t, aim) {
    for (let i = 0; i < 6; i++) {
      const k = span(t, 5 + i * 2.4, FX.impact - 2 + i * 2.4);
      if (k <= 0 || k >= 1) continue;
      const [x, y] = arc(aim, k, Math.sin(i * 2) * 26);
      glow(p, x, y, 7, ice);
      p.ring("#86e8ff", x, y, 14, 5, 2);
      p.ring("#37abe0", x, y, 5, 14, 2);
    }
    [0, 3, 6, 9].forEach((d, i) => impact(p, aim.to, t - FX.impact - d, ice, 0.5, i + 1));
  },
  /** Sopro de fogo. */
  laravel(p, t, aim) {
    for (let i = 0; i < 90; i++) {
      const start = 5 + (i / 90) * 19;
      const k = (t - start) / 13;
      if (k <= 0 || k >= 1) continue;
      const spread = (hash(i, 2) - 0.5) * 46 * k;
      const [x, y] = arc(aim, k * 1.12, 0);
      const r = 3 + k * 9 * (0.6 + hash(i, 7) * 0.6);
      p.disc(k < 0.3 ? "#fff2b0" : k < 0.55 ? "#ffc53d" : k < 0.8 ? "#ff7a2e" : "#a8242499", x, y + spread - k * 6, k > 0.85 ? r * 0.5 : r);
      if (k < 0.7) p.disc(k < 0.4 ? "#ffffff" : "#ffe08a", x + 2, y + spread - k * 6, r * 0.45);
    }
    impact(p, aim.to, t - FX.impact, gold, 0.8, 3);
  },
  /** Pisão: a terra se abre até o protagonista. */
  php(p, t, aim) {
    const floor = aim.to[1] + 30;
    for (let i = 0; i < 11; i++) {
      const age = t - 6 - i * 1.4;
      if (age < 0 || age > 15) continue;
      const x = mix(aim.from[0] - 10, aim.to[0] - 6, i / 10);
      const h = (14 + i * 3) * Math.min(1, age / 3) * (age > 10 ? 1 - (age - 10) / 5 : 1);
      p.poly(INK, [[x - 10, floor + 2], [x + 2, floor - h - 4], [x + 11, floor + 2]]);
      p.poly(["#33376f", "#6a72ba", "#aeb6ec", "#ffffff"], [[x - 7, floor], [x + 2, floor - h], [x + 8, floor]]);
      sparks(p, x, floor, age, ["#ffffff", "#c0c8f4", "#8f98d8", "#4b5196"], 6, 3, i + 1);
    }
    impact(p, aim.to, t - FX.impact, ["#ffffff", "#e0e4ff", "#9aa0e0", "#4b5196"], 0.8, 2);
  },
  /** Vendaval de folhas cortantes. */
  "spring-boot"(p, t, aim) {
    for (let i = 0; i < 54; i++) {
      const k = (t - 5 - hash(i, 1) * 15) / 14;
      if (k <= 0 || k >= 1) continue;
      const [x, y] = arc(aim, k * 1.1, 0);
      const swirl = Math.sin(k * 11 + i) * (10 + hash(i, 4) * 26);
      const a = t * 0.6 + i;
      const [dx, dy] = [Math.cos(a) * 6, Math.sin(a) * 4];
      const color = ["#82cc52", "#4ca544", "#c6ee7c", "#ff9ecb"][i % 4];
      p.poly(color, [[x - dx, y + swirl - dy], [x + dy, y + swirl - dx * 0.6], [x + dx, y + swirl + dy], [x - dy, y + swirl + dx * 0.6]]);
      p.line("#1b5834", x - dx, y + swirl - dy, x + dx, y + swirl + dy);
    }
    [0, 4, 8].forEach((d, i) => impact(p, aim.to, t - FX.impact - d, green, 0.5, i + 1));
  },
  /** Jato de tinta e bolhas. */
  rest(p, t, aim) {
    for (let i = 0; i < 46; i++) {
      const k = (t - 5 - (i / 46) * 15) / 13;
      if (k <= 0 || k >= 1) continue;
      const [x, y] = arc(aim, k, 34 + (hash(i, 3) - 0.5) * 30);
      const r = 3 + hash(i, 9) * 6;
      if (i % 4) p.disc(i % 3 ? "#1a1240" : "#352a70", x, y, r);
      else {
        p.ring("#a6f2dc", x, y, r, r, 2);
        p.dot("#ffffff", x - r / 2, y - r / 2);
      }
    }
    const age = t - FX.impact;
    if (age >= 0 && age < 20)
      for (let i = 0; i < 9; i++) p.disc("#1a1240", aim.to[0] + (hash(i, 1) - 0.5) * 50, aim.to[1] + (hash(i, 2) - 0.5) * 46 + age * hash(i, 5) * 1.6, Math.max(0, 7 - age * 0.35));
    sparks(p, ...aim.to, age, ["#a6f2dc", "#4accb8", "#352a70", "#1a1240"], 22, 5, 2);
  },
  /** O anel se solta e gira até o alvo. */
  nodejs(p, t, aim) {
    [0, 6].forEach((delay, i) => {
      const k = span(t, 5 + delay, FX.impact + delay);
      if (k <= 0 || k >= 1) return;
      const [x, y] = arc(aim, k, i ? -10 : 44);
      const tilt = 0.45 + Math.sin(t * 0.8) * 0.35;
      for (let g = 2; g >= 0; g--) {
        const [gx, gy] = arc(aim, Math.max(0, k - g * 0.07), i ? -10 : 44);
        if (g) p.ring(g === 2 ? "#3a7a2c66" : "#8fe04a88", gx, gy, 23, 23 * tilt, 3);
      }
      p.ring("#143c1a", x - 1, y - 1, 23, 23 * tilt, 6);
      p.ring("#8fe04a", x, y, 23, 23 * tilt, 4);
      const a = t * 0.9;
      p.rect("#ffffff", x + Math.cos(a) * 23 - 1, y + Math.sin(a) * 23 * tilt - 1, 6, 6);
    });
    [0, 6].forEach((d, i) => impact(p, aim.to, t - FX.impact - d, green, 0.7, i + 1));
  },
  /** Alucinação: uma enxurrada de letras sem sentido. */
  "generative-ai"(p, t, aim) {
    for (let i = 0; i < 70; i++) {
      const k = (t - 4 - (i / 70) * 17) / 14;
      if (k <= 0 || k >= 1) continue;
      const [x, y] = arc(aim, k, 0);
      const spread = Math.sin(k * Math.PI) * (hash(i, 1) - 0.5) * 92;
      const color = ["#5fe0ff", "#c07eff", "#ff8ae0", "#ffffff"][i % 4];
      glyph(p, x + 2, y + spread, i + (t >> 2), "#160b28", 3);
      glyph(p, x, y + spread - 1, i + (t >> 2), color, 3);
    }
    // Faixas deslocadas, como imagem com defeito
    if (t > FX.impact - 2 && t < FX.impact + 9) for (let i = 0; i < 6; i++) p.rect(["#5fe0ff99", "#ff8ae099"][i % 2], aim.to[0] - 30 + (hash(i, t >> 1) - 0.5) * 26, aim.to[1] - 28 + i * 10, 54, 4);
    [0, 5, 10].forEach((d, i) => impact(p, aim.to, t - FX.impact - d, i % 2 ? pink : ice, 0.55, i + 1));
  },
  /** Bote: um jato de veneno em espiral. */
  python(p, t, aim) {
    const [head, tail] = [span(t, 5, FX.impact), span(t, FX.impact - 4, 32)];
    [0, Math.PI].forEach((phase, lane) => {
      for (let k = tail; k < head; k += 0.007) {
        const [x, y] = arc(aim, k, 0);
        const wave = Math.sin(k * 20 - t * 0.5 + phase) * 15;
        p.disc(lane ? "#22539c" : "#c48a24", x, y + wave, 4);
        p.rect(lane ? "#62aae8" : "#ffdf72", x - 1, y + wave - 2, 3, 3);
      }
    });
    if (head > 0 && head < 1) glow(p, ...arc(aim, head), 9, green);
    [0, 5].forEach((d, i) => impact(p, aim.to, t - FX.impact - d, i ? ice : gold, 0.7, i + 1));
  },
};
