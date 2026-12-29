import { hash, INK, LOOP, type Pixels, type Ramp } from "./pixels";

const veil: Ramp = ["#0c0824", "#191040", "#291a62", "#3f2a8a", "#5e44b8", "#8a70e0"];
const crystal: Ramp = ["#1a2a78", "#2c4cb8", "#4a80ea", "#7cb8ff", "#bfe6ff", "#ffffff"];
const gold: Ramp = ["#7a4a18", "#b87c22", "#eab23a", "#ffdf72", "#fff6c4"];
const skin: Ramp = ["#2a2058", "#463a88", "#6a5cb8", "#968ae0", "#c8c0ff"];
const irises: Ramp[] = [
  ["#0c3a78", "#1c74c8", "#4ab8ff", "#b4f0ff"],
  ["#4a0f7a", "#8a2ad8", "#c07eff", "#f0dcff"],
  ["#7a1248", "#d03488", "#ff8ac8", "#ffe0f4"],
];

function rune(p: Pixels, x: number, y: number, seed: number, color: string) {
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (hash(i + seed * 5, j + seed) > 0.42) p.dot(color, x + i, y + j);
}

/** Olho de cristal; a íris troca de cor e a pupila, de forma. */
function eye(p: Pixels, x: number, y: number, r: number, frame: number, hurt: boolean) {
  const mood = Math.floor(frame / 12) % 3;
  const look = Math.round(Math.sin((frame / LOOP) * Math.PI * 2) * r * 0.12) - Math.round(r * 0.12);
  p.ball(["#8a90c8", "#c4cdf0", "#eef2ff", "#ffffff"], x, y, r, r * 0.8);
  if (hurt) {
    for (const [color, size] of [[INK, 5], ["#ff6b8b", 2]] as const) {
      p.line(color, x - r * 0.5, y - r * 0.4, x + r * 0.5, y + r * 0.4, size);
      p.line(color, x - r * 0.5, y + r * 0.4, x + r * 0.5, y - r * 0.4, size);
    }
    return;
  }
  p.disc(INK, x + look, y, r * 0.66);
  p.ball(irises[mood], x + look, y, r * 0.58, r * 0.58, (a, b) => Math.sin(Math.atan2(b - y, a - x - look) * 9) * 0.16);
  const s = r * 0.34;
  if (mood === 0) p.disc(INK, x + look, y, s * 0.55, s * 1.3);
  else if (mood === 1) p.poly(INK, [[x + look, y - s * 1.4], [x + look + s * 0.35, y - s * 0.35], [x + look + s * 1.4, y], [x + look + s * 0.35, y + s * 0.35], [x + look, y + s * 1.4], [x + look - s * 0.35, y + s * 0.35], [x + look - s * 1.4, y], [x + look - s * 0.35, y - s * 0.35]]);
  else p.disc(INK, x + look, y, s);
  p.disc("#ffffff", x + look - r * 0.24, y - r * 0.26, Math.max(1, r * 0.13));
}

/** IA generativa: oráculo de cristal, vestido de noite e cercado de palavras. */
export function drawOracle(p: Pixels, frame: number, hurt = false) {
  const turn = (frame / LOOP) * Math.PI * 2;
  const y = Math.round(Math.sin(turn * 2) * 2);
  const cx = 84;

  // Halo de runas atrás da cabeça
  p.part(INK, (q) => {
    q.ring(gold[1], cx, 52 + y, 47, 47, 5);
    q.ring(gold[3], cx, 52 + y, 47, 47, 2);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + turn / 12;
      const [x, cy] = [cx + 1 + Math.cos(a) * 48, 53 + y + Math.sin(a) * 48];
      if (i % 3 === 0) q.poly(gold, [[x, cy - 8], [x + 6, cy], [x, cy + 8], [x - 6, cy]]);
      else q.ball(gold, x, cy, 3);
    }
  });
  // Manto que se desfaz em pontas
  p.part("#060314", (q) => {
    const folds = (x: number, py: number) => Math.sin((x - cx) * 0.22 + Math.sin(py * 0.05 + turn) * 1.2) * 0.16;
    for (let i = 0; i < 9; i++) {
      const x = cx - 44 + i * 11;
      q.limb(veil, [[cx + (x - cx) * 0.6, 100 + y, 13], [x, 124 + y, 10], [x + Math.sin(turn + i) * 4, 141 + (i % 2) * 6, 1]], folds);
    }
    q.limb(veil, [[cx, 74 + y, 27], [cx, 94 + y, 33], [cx, 104 + y, 36]], folds);
    for (let i = 0; i < 26; i++) {
      const [x, sy] = [cx - 36 + hash(i, 4) * 72, 88 + hash(i, 8) * 50 + y];
      if (q.solid(Math.round(x), Math.round(sy))) q.dot((i * 5 + frame) % 18 < 9 ? "#ffffff" : "#8a70e0", x, sy);
    }
  });
  // Capuz de cristal
  p.part("#060314", (q) => {
    q.poly(veil.slice(1), [[cx, 6 + y], [cx + 28, 22 + y], [cx + 41, 54 + y], [cx + 34, 84 + y], [cx, 96 + y], [cx - 34, 84 + y], [cx - 41, 54 + y], [cx - 28, 22 + y]]);
    q.line(veil[5], cx, 8 + y, cx - 28, 23 + y, 2);
    q.line(veil[4], cx - 28, 23 + y, cx - 40, 54 + y, 2);
  });
  p.part("#0c1440", (q) => {
    const facets: [number, number][] = [[0, 16], [23, 28], [32, 54], [24, 78], [0, 88], [-24, 78], [-32, 54], [-23, 28]];
    facets.forEach(([ax, ay], i) => {
      const [bx, by] = facets[(i + 1) % 8];
      const tone = [3, 2, 1, 0, 1, 2, 4, 4][i];
      q.poly([crystal[Math.max(0, tone - 1)], crystal[tone], crystal[tone + 1]], [[cx, 54 + y], [cx + ax, ay + y], [cx + bx, by + y]]);
      q.line(crystal[Math.min(5, tone + 1)], cx + ax, ay + y, cx, 54 + y);
    });
    q.line("#ffffff", cx - 21, 30 + y, cx - 29, 50 + y, 2);
  });
  p.part("#0c1440", (q) => eye(q, cx, 54 + y, 23, frame, hurt));
  // Pálpebra pesada, que dá o olhar severo
  if (!hurt)
    p.part("#060314", (q) => q.poly(veil.slice(2), [[cx - 29, 48 + y], [cx - 22, 33 + y], [cx, 29 + y], [cx + 22, 33 + y], [cx + 29, 48 + y], [cx + 14, 41 + y], [cx, 44 + y], [cx - 14, 41 + y]]));
  // Joia no peito
  p.part("#3c2208", (q) => {
    q.poly(gold, [[cx - 20, 94 + y], [cx + 20, 94 + y], [cx, 116 + y]]);
    q.poly(irises[Math.floor(frame / 12) % 3], [[cx, 96 + y], [cx + 7, 102 + y], [cx, 110 + y], [cx - 7, 102 + y]]);
  });
  // Mãos soltas, com um texto que se escreve entre elas
  [-1, 1].forEach((side) => {
    const [x, hy] = [cx + side * 55, 100 + Math.round(Math.sin(turn * 2 + side) * 4)];
    p.part("#0c0824", (q) => {
      [-7, -2, 3, 8].forEach((d, i) => q.limb(skin, [[x + d, hy, 3], [x + d * 1.2, hy - 11 - (i % 3 ? 3 : 0), 1.4]]));
      q.ball(skin, x, hy + 2, 10, 8);
      q.limb(skin, [[x - side * 8, hy + 2, 3], [x - side * 13, hy - 5, 1.5]]);
      q.ball(gold, x, hy + 11, 9, 3, undefined, 5);
    });
  });
  // Tábuas de texto em órbita
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * Math.PI) / 2;
    const [x, ty] = [cx + Math.cos(a) * 66, 60 + Math.sin(a) * 34 + y];
    if (Math.abs(Math.cos(a)) < 0.35) continue;
    p.part(INK, (q) => {
      q.poly(["#2c1f6e", "#4a36a0", "#6a54cc"], [[x - 9, ty - 11], [x + 9, ty - 11], [x + 9, ty + 11], [x - 9, ty + 11]]);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (r * 3 + c <= ((frame >> 1) + i * 3) % 12) rune(q, x - 7 + c * 5, ty - 8 + r * 6, i * 9 + r * 3 + c, ["#5fe0ff", "#ff8ae0", "#ffe08a", "#b4f0ff"][i]);
    });
  }
  p.outline();
}

export const COMPANION = { width: 28, height: 30 };
/** O Oráculo depois de vencido: pequeno, flutuando ao lado do protagonista. */
export function drawCompanion(p: Pixels, frame: number) {
  const y = 15 + Math.round(Math.sin((frame / LOOP) * Math.PI * 4) * 2);
  p.poly(crystal, [[14, y - 11], [22, y - 6], [23, y + 4], [14, y + 11], [5, y + 4], [6, y - 6]]);
  p.line("#ffffff", 13, y - 9, 7, y - 5);
  if (frame % 36 > 33) p.line(INK, 9, y, 19, y);
  else {
    p.ball(["#c4cdf0", "#ffffff"], 14, y, 7, 5.4);
    p.disc("#8200da", 15, y, 3.4);
    p.disc(INK, 15, y, 1.6);
    p.rect("#ffffff", 13, y - 2, 2, 2);
  }
  [0, 1].forEach((i) => {
    const a = (frame / LOOP) * Math.PI * 2 + i * Math.PI;
    p.rect("#ffd44a", 14 + Math.cos(a) * 11, y + Math.sin(a) * 4, 2, 2);
  });
  p.outline();
}
