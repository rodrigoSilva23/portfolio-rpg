import type { ItemId } from "./items";
import type { Pixels, Ramp } from "./pixels";

export const HERO = { width: 48, height: 64 };
export type HeroPose = "idle" | "walk" | "cast" | "hurt" | "win";

const skin: Ramp = ["#5e3524", "#7e4c30", "#9a603c", "#b07449", "#c68c5c"];
const hair: Ramp = ["#120a0e", "#1f1416", "#2f2020", "#46312c"];
const polo: Ramp = ["#16296f", "#2443a8", "#2f59cf", "#4474ee", "#79a1ff"];
const trousers: Ramp = ["#1f2448", "#2e3563", "#3f4880", "#56619c"];
const shoes: Ramp = ["#7a4c2c", "#a87040", "#cf9a62", "#ecc48c"];
const bootTones: Ramp = ["#141f20", "#24332f", "#3a4e46", "#566f62", "#7f9a87"];
/** Uma luva para cada verbo da API. */
const getTones: Ramp = ["#0f4a34", "#1c7a4c", "#35b06a", "#74e09a", "#d0ffdc"];
const postTones: Ramp = ["#6b3410", "#b05c18", "#ec9430", "#ffc25c", "#fff0b8"];
const capeTones: Ramp = ["#3b2f7d", "#5a48ac", "#7f6cd4", "#a99af0"];
const pythonBlue: Ramp = ["#1c3c68", "#2f6299", "#4584b6", "#7fb8e4"];
const pythonYellow: Ramp = ["#b07c1c", "#e8b830", "#ffde57", "#fff3b0"];
const edge = "#160b28";

type Joint = [number, number];

/**
 * Protagonista em três quartos, olhando para a direita, com os itens que já ganhou.
 * Em `cast`, os quadros 0 a 4 preparam o golpe e os seguintes o soltam.
 */
export function drawHero(p: Pixels, frame: number, pose: HeroPose, gear: readonly ItemId[] = []) {
  const has = (item: ItemId) => gear.includes(item);
  const walk = pose === "walk";
  const cycle = (frame / 8) * Math.PI * 2;
  const breath = Math.round(Math.sin(frame * 0.35) * 0.6 + 0.4);
  const bob = walk ? Math.round(Math.abs(Math.sin(cycle)) * -2) + 1 : pose === "win" ? -Math.round(Math.abs(Math.sin(frame * 0.5)) * 2) : breath;
  const charging = pose === "cast" && frame < 5;
  const casting = pose === "cast" && frame >= 5 && frame < 16;
  const lean = charging ? -2 : casting ? 2 : pose === "hurt" ? -3 : 0;
  const cx = 23 + lean;
  const y = bob + (pose === "hurt" ? 1 : 0);

  const leg = (hip: number, phase: number, shade: Ramp) => {
    const swing = walk ? Math.sin(phase) * 7 : 0;
    const lift = walk ? Math.max(0, Math.cos(phase)) * 4 : 0;
    const spread = casting ? (hip > 22 ? 5 : -4) : charging ? (hip > 22 ? 3 : -3) : pose === "hurt" ? (hip > 22 ? 3 : -2) : 0;
    const foot: Joint = [hip + swing + spread, 57 - lift];
    p.part(edge, (q) => {
      q.limb(shade, [[hip + lean / 2, 43 + y, 4], [hip + (swing + spread) * 0.6 + (lift ? 1.5 : 0), 50 - lift / 2, 3.6], [foot[0], foot[1] - 1, 3]]);
      if (has("boots")) q.limb(bootTones, [[foot[0], foot[1] - 5, 3.6], [foot[0], foot[1], 3.4]]);
      q.ball(has("boots") ? bootTones : shoes, foot[0] + 2, foot[1] + 2, 5.2, 2.4, undefined, 2.6);
      q.rect(has("boots") ? (frame % 6 < 3 ? "#f2ffc4" : "#8fe04a") : "#f4ead8", foot[0] - 3, foot[1] + 4, 11, 1);
      if (has("boots")) q.rect("#8fe04a", foot[0] - 3, foot[1] - 6, 7, 1);
    });
  };
  const arm = (shoulder: Joint, elbow: Joint, hand: Joint, watch: boolean) =>
    p.part(edge, (q) => {
      q.limb(skin, [[...shoulder, 2.8], [...elbow, 2.7], [...hand, 2.2]]);
      q.ball(has("gloves") ? (watch ? getTones : postTones) : skin, hand[0], hand[1], has("gloves") ? 3.4 : 2.9, has("gloves") ? 3.2 : 2.8);
      const cuff: Joint = [shoulder[0] + (elbow[0] - shoulder[0]) * 0.55, shoulder[1] + (elbow[1] - shoulder[1]) * 0.55];
      q.limb(polo, [[...shoulder, 3.9], [...cuff, 3.7]]);
      if (!watch) return;
      const [wx, wy] = [elbow[0] + (hand[0] - elbow[0]) * 0.62, elbow[1] + (hand[1] - elbow[1]) * 0.62];
      q.rect("#cfd6ea", wx - 2, wy - 1, 5, 3);
      q.rect("#28304c", wx - 1, wy, 2);
    });

  if (has("cape"))
    p.part(edge, (q) => {
      const wind = Math.sin(frame * 0.35) * 1.5 + (walk ? 3 : casting ? 4 : 0);
      q.poly(capeTones, [[cx - 9, 27 + y], [cx + 9, 27 + y], [cx + 14 - wind * 0.4, 53 + y], [cx + 6, 55 + y], [cx - 2, 53 + y], [cx - 9 - wind * 0.6, 56 + y], [cx - 16 - wind, 52 + y]], (x, py) => (Math.round(x + py * 0.35) % 6 === 0 ? -0.22 : 0));
    });
  // Braço e perna de trás
  const swing = walk ? Math.sin(cycle) * 6 : 0;
  const back: Joint = [cx + 8, 32 + y];
  if (charging) arm(back, [cx + 12, 37 + y], [cx + 6, 40 + y], false);
  else if (casting) arm(back, [cx + 14, 31 + y], [cx + 17, 28 + y], false);
  else if (pose === "win") arm(back, [cx + 14, 28 + y], [cx + 15, 20 + y], false);
  else if (pose === "hurt") arm(back, [cx + 13, 34 + y], [cx + 15, 28 + y], false);
  else arm(back, [cx + 9 + swing * 0.4, 38 + y], [cx + 10 + swing, 42 + y], false);
  leg(27, cycle + Math.PI, trousers.slice(0, 3));
  leg(19, cycle, trousers);

  // Tronco: polo com gola, botões e cinto
  p.part(edge, (q) => {
    q.limb(skin, [[cx + 1, 25 + y, 4], [cx + 1, 30 + y, 4]]);
    q.limb(polo, [[cx - 1, 32.5 + y, 8.6], [cx, 38 + y, 8.2]], (x, py) => ((x * 2 + py) % 11 === 0 ? -0.12 : 0));
    q.rect("#241a22", cx - 7, 43 + y, 15, 2);
    q.rect("#e8edf8", cx + 1, 43 + y, 3, 2);
    q.poly(skin[2], [[cx - 1, 27 + y], [cx + 6, 27 + y], [cx + 3, 31 + y]]);
    q.poly(polo[4], [[cx - 5, 27 + y], [cx - 1, 27 + y], [cx + 1, 31 + y], [cx - 3, 31 + y]]);
    q.poly(polo[3], [[cx + 6, 27 + y], [cx + 9, 28 + y], [cx + 7, 31 + y], [cx + 4, 31 + y]]);
    q.line(polo[0], cx + 3, 32 + y, cx + 3, 36 + y);
    q.dot("#dfe8ff", cx + 3, 33 + y);
    q.dot("#dfe8ff", cx + 3, 35 + y);
  });
  for (let i = -7; i <= 7; i++) for (let j = 45; j < 48; j++) if (p.solid(cx + i, j + y)) p.tone(trousers, 0.62 - i * 0.04, cx + i, j + y);

  if (has("cape")) p.part("#33376f", (q) => [-8, -4, 0, 4, 8].forEach((d) => q.ball(["#a9b2e0", "#dfe4fa", "#ffffff"], cx + d, 28 + y + (Math.abs(d) < 5 ? 1 : 0), 2.8, 2.2)));
  if (has("amulet"))
    p.part(edge, (q) => {
      q.line("#ffd44a", cx - 2, 30 + y, cx + 2, 34 + y);
      q.line("#ffd44a", cx + 7, 30 + y, cx + 3, 34 + y);
      const [ax, ay] = [cx + 2, 37 + y];
      q.disc("#101c3c", ax, ay, 4, 3.6);
      [-1, 1].forEach((side) => q.line("#61dafb", ax - 2, ay - 2 * side, ax + 2, ay + 2 * side));
      q.line("#61dafb", ax - 3, ay, ax + 3, ay);
      q.dot("#ffffff", ax, ay);
    });
  // Cabeça
  const [hx, hy] = [cx + 1 + (casting ? 1 : 0), 16 + y + (charging ? 1 : 0)];
  p.part(edge, (q) => {
    q.ball(skin, hx, hy, 11.5, 12, undefined, 2.5);
    // Corte baixo, com degradê nas laterais
    for (let j = -13; j <= 3; j++)
      for (let i = -12; i <= 12; i++) {
        if (!q.solid(hx + i, hy + j)) continue;
        const front = i > 9 ? -4 : -5.5 - (i > 8 ? 1 : 0) - (i < 0 ? 0 : i * 0.08);
        const side = i < -5 - Math.max(0, j) * 0.5;
        if (j < front) q.tone(hair, 0.62 - (j + 13) * 0.02 - i * 0.03 + (((i + 40) * 3 + (j + 20) * 5) % 7 === 0 ? 0.3 : 0), hx + i, hy + j);
        else if (side && j < 2) q.tone(["#1f1416", "#3a2520", "#5e3c2c"], (j + 5) / 7, hx + i, hy + j, 1);
      }
    q.poly(hair[1], [[hx - 10, hy - 9], [hx - 5, hy - 13], [hx + 6, hy - 13], [hx + 10, hy - 9], [hx + 9, hy - 6], [hx - 9, hy - 6]], undefined);
    for (let i = -8; i < 9; i += 3) q.line(hair[3], hx + i, hy - 11 + (Math.abs(i) > 5 ? 1 : 0), hx + i + 2, hy - 11 + (Math.abs(i) > 5 ? 1 : 0));
    for (let i = -8; i < 9; i += 4) q.dot(hair[2], hx + i + 1, hy - 8);
    // Orelha
    q.ball(skin, hx - 9, hy + 2, 2.4, 3.2);
    q.rect(skin[0], hx - 9, hy + 1, 1, 3);
    // Barba cheia, bem desenhada
    for (let j = 3; j <= 12; j++)
      for (let i = -9; i <= 12; i++) {
        if (!q.solid(hx + i, hy + j)) continue;
        const jaw = i < -4 ? j > 3 : j > 7 - (i > 9 ? 2 : 0);
        const moustache = j >= 5 && j <= 6 && i >= -1 && i <= 9;
        const sides = j > 5 && (i < 0 || i > 8);
        if (jaw || moustache || sides) q.tone(hair, 0.5 - (j - 4) * 0.045 - (i + 9) * 0.008 + ((i * 5 + j * 3) % 6 === 0 ? 0.25 : 0), hx + i, hy + j);
      }
    // Sorriso
    const smile = pose !== "hurt";
    q.rect(smile ? "#7c2f35" : "#3a1520", hx + 1, hy + 7, 7, smile ? 3 : 2);
    q.rect("#ffffff", hx + 1, hy + 7, 7, 1);
    if (smile) q.rect("#d97a70", hx + 3, hy + 9, 3);
    // Nariz
    q.rect(skin[4], hx + 4, hy, 1, 3);
    q.rect(skin[1], hx + 3, hy + 4, 4);
    q.rect(skin[4], hx + 5, hy + 3, 2);
    // Sobrancelhas e olhos
    const blink = pose === "hurt" || frame % 34 > 31;
    [[-3, 5], [7, 4]].forEach(([ex, w]) => {
      const angry = pose === "cast" ? 1 : 0;
      q.rect(hair[1], hx + ex, hy - 4 + (ex < 0 ? 0 : angry), w, 1);
      q.rect(hair[1], hx + ex + (ex < 0 ? 1 : 0), hy - 3, w - 1, 1);
      if (blink) return q.rect(skin[0], hx + ex, hy, w, 1);
      q.rect("#ffffff", hx + ex, hy - 1, w, 3);
      q.rect(skin[0], hx + ex, hy - 2, w, 1);
      q.rect("#2a140e", hx + ex + w - 2, hy - 1, 2, 3);
    });
  });

  if (has("glasses"))
    [[-4, 7], [6, 6]].forEach(([dx, w], lens) => {
      p.rect("#8fe04a30", hx + dx, hy - 2, w, 5);
      p.rect("#8fe04a", hx + dx, hy - 3, w, 1);
      p.rect("#57b83a", hx + dx, hy + 3, w, 1);
      p.rect("#8fe04a", hx + dx - 1, hy - 2, 1, 5);
      p.rect("#57b83a", hx + dx + w, hy - 2, 1, 5);
      p.rect("#8fe04a", lens ? hx + 3 : hx - 9, hy - 1, lens ? 3 : 4, 1);
    });
  if (has("crown"))
    p.part(edge, (q) => {
      q.poly(pythonBlue, [[hx - 9, hy - 6], [hx - 10, hy - 11], [hx - 5, hy - 9], [hx, hy - 13], [hx, hy - 6]]);
      q.poly(pythonYellow, [[hx, hy - 6], [hx, hy - 13], [hx + 5, hy - 9], [hx + 10, hy - 11], [hx + 9, hy - 6]]);
      q.disc("#160b28", hx, hy - 8, 2.6);
      q.disc("#ffffff", hx, hy - 8, 1.6);
    });
  const shield = (x: number, sy: number) =>
    p.part(edge, (q) => {
      const hexagon = (r: number): Joint[] => [[x, sy - r], [x + r * 0.9, sy - r / 2], [x + r * 0.9, sy + r / 2], [x, sy + r], [x - r * 0.9, sy + r / 2], [x - r * 0.9, sy - r / 2]];
      q.poly(["#565c8c", "#8f97c4", "#c9d0ee"], hexagon(8.5));
      q.poly(["#2c7c38", "#4ca544", "#6db33f", "#82cc52"], hexagon(6.8));
      q.ring("#ffffff", x, sy + 0.5, 3.4, 3.4, 1);
      q.rect("#6db33f", x - 1, sy - 4, 3, 3);
      q.rect("#ffffff", x, sy - 4, 1, 5);
    });
  if (has("shield") && !casting && !charging) shield(...((pose === "win" ? [cx + 13, 37 + y] : pose === "hurt" ? [cx + 14, 33 + y] : [cx + 13 + swing * 0.5, 40 + y]) as Joint));

  // Braço da frente, com o relógio
  const front: Joint = [cx - 8, 32 + y];
  if (charging) arm(front, [cx - 11, 38 + y], [cx - 1, 40 + y], true);
  else if (casting) arm(front, [cx + 2, 34 + y], [cx + 13, 32 + y], true);
  else if (pose === "win") arm(front, [cx - 13, 37 + y], [cx - 7, 41 + y], true);
  else if (pose === "hurt") arm(front, [cx - 13, 35 + y], [cx - 12, 41 + y], true);
  else arm(front, [cx - 10 - swing * 0.4, 38 + y], [cx - 9 - swing, 43 + y], true);

  if (has("shield") && (casting || charging)) shield(cx - 7, 37 + y);

  if (charging) {
    // Energia que se junta entre as mãos
    const r = 1 + frame;
    p.disc("#8200da", cx + 3, 41 + y, r + 1);
    p.disc("#c07eff", cx + 3, 41 + y, r);
    p.disc("#ffffff", cx + 3, 41 + y, r / 2);
  }
}
