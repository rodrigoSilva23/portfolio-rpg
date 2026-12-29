import { hash, LOOP, type Pixels, type Ramp } from "./pixels";

export const BOSS = { width: 168, height: 152 };

const plasma: Ramp = ["#0b1c44", "#123063", "#1a4c8c", "#2478bd", "#37abe0", "#86e8ff", "#e2fcff"];
const rock: Ramp = ["#0a1636", "#13275a", "#1e3f82", "#2f62ad", "#5a94d8"];
const horn: Ramp = ["#1d5c8a", "#2f9acb", "#6fdcf7", "#d8fbff"];

/** Guardião atômico: um núcleo vivo preso a três órbitas. Criatura original, não o logotipo. */
export function drawReactBoss(p: Pixels, frame: number, hurt = false) {
  const turn = (frame / LOOP) * Math.PI * 2;
  const cx = 84;
  const cy = 78 + Math.round(Math.sin(turn * 2) * 2);
  const orbit = (front: boolean) =>
    [0.35, 1.4, 2.45].forEach((angle, index) => {
      const at = (t: number) => {
        const [x, y] = [Math.cos(t) * 76, Math.sin(t) * 24];
        return [cx + x * Math.cos(angle) - y * Math.sin(angle), cy + (x * Math.sin(angle) + y * Math.cos(angle)) * 0.88];
      };
      const lead = turn + index * 2.1;
      const path = Array.from({ length: 420 }, (_, i) => (i / 420) * Math.PI * 2).filter((t) => Math.sin(t) > 0 === front);
      for (const t of path) {
        const [x, y] = at(t);
        p.rect("#0f3a63", x - 1, y - 1, front ? 5 : 3, front ? 5 : 4);
      }
      for (const t of path) {
        const [x, y] = at(t);
        // O rastro acende atrás do elétron e apaga aos poucos
        const behind = (((lead - t) % 6.283) + 6.283) % 6.283;
        const glow = Math.max(0, 1 - behind / 2.6);
        const size = front ? 3 : 2;
        p.rect(glow > 0.7 ? "#e2fcff" : glow > 0.35 ? "#86e8ff" : front ? "#37abe0" : "#2478bd", x, y, size, size);
      }
      if (Math.sin(lead) > 0 === front) {
        const [x, y] = at(lead);
        p.disc("#37abe066", x + 1, y, 8);
        p.ball(["#c07a1e", "#ffb627", "#ffe08a", "#ffffff"], x + 1, y, 4.5);
      }
    });

  orbit(false);
  // Chifres de cristal
  [-1, 1].forEach((side) =>
    p.part("#0b1c44", (q) => {
      q.limb(horn, [[cx + side * 20, cy - 20, 7], [cx + side * 29, cy - 34, 5], [cx + side * 30, cy - 47, 1]]);
      q.line("#d8fbff", cx + side * 22 - 2, cy - 24, cx + side * 28 - 1, cy - 38);
      q.limb(horn, [[cx + side * 30, cy - 12, 4], [cx + side * 41, cy - 20, 1]]);
    }),
  );
  // Núcleo: crosta rachada com plasma por dentro
  p.part("#081230", (q) => {
    const pulse = Math.sin(turn * 3) * 0.08;
    q.ball(plasma, cx, cy, 34, 32, (x, y) => {
      const [dx, dy] = [x - cx, y - cy];
      return Math.sin(dx * 0.22 + turn * 2 + Math.sin(dy * 0.18) * 2) * 0.09 + pulse;
    });
    // Placas de rocha em volta do rosto
    q.ball(rock, cx, cy, 34, 32, (x, y) => (hash(x >> 2, y >> 2) - 0.5) * 0.12);
    for (let y = -27; y <= 26; y++)
      for (let x = -29; x <= 29; x++) {
        const a = Math.atan2(y, x);
        const crack = Math.abs(Math.sin(a * 3.5 + Math.sin(Math.hypot(x, y) * 0.3) * 0.5)) < 0.13 && Math.hypot(x, y) > 21;
        const face = (x / 25) ** 2 + ((y + 1) / 21) ** 2;
        if (crack) q.dot(plasma[4 + ((x + y + frame) & 1)], cx + x, cy + y);
        else if (face < 1) q.tone(plasma, 0.58 - y * 0.012 - x * 0.005 + pulse + (face > 0.86 ? -0.22 : 0), cx + x, cy + y);
      }
    q.limb(["#5a94d8", "#b8e6ff"], [[cx - 24, cy - 17, 1.5], [cx - 13, cy - 26, 1.5]]);
    q.dot("#ffffff", cx - 26, cy - 13);
  });
  orbit(true);
  // O rosto fica à frente das órbitas
  p.part("#081230", (q) => {
    [-1, 1].forEach((side) => {
      const x = (n: number) => cx + side * n;
      if (hurt) {
        q.line("#ff6b8b", x(6), cy - 10, x(16), cy - 4, 3);
        q.line("#ff6b8b", x(6), cy - 1, x(16), cy - 5, 3);
        return;
      }
      q.poly(["#ff9a2e", "#ffc53d", "#ffe98a", "#ffffff"], [[x(5), cy - 6], [x(20), cy - 15], [x(19), cy - 3], [x(12), cy + 1], [x(6), cy]]);
      q.rect("#2a0d18", x(10) - 1, cy - 8, 3, 7);
      q.line(rock[0], x(3), cy - 8, x(21), cy - 18, 3);
    });
    q.poly("#1a0816", [[cx - 18, cy + 8], [cx + 18, cy + 8], [cx + 13, cy + 21], [cx - 13, cy + 21]]);
    q.rect("#7a1f4a", cx - 9, cy + 17, 19, 3);
    for (let i = 0; i < 7; i++) {
      const x = cx - 15 + i * 5;
      q.poly(["#b9d4ee", "#ffffff"], [[x - 2, cy + 7], [x + 3, cy + 7], [x, cy + 14]]);
      if (i > 0 && i < 6) q.poly(["#b9d4ee", "#ffffff"], [[x - 1, cy + 22], [x + 3, cy + 22], [x + 1, cy + 17]]);
    }
  });
  // Garras soltas
  [-1, 1].forEach((side) => {
    const x = cx + side * 52;
    const y = cy + 26 + Math.round(Math.sin(turn * 2 + side) * 4);
    p.part("#081230", (q) => {
      q.ball(rock, x, y, 11, 9, (a, b) => (hash(a >> 1, b >> 1) - 0.5) * 0.1);
      q.ring("#37abe0", x, y - 1, 6, 4);
      [-8, -1, 6].forEach((dx) => q.limb(["#8fb4d8", "#e8f6ff", "#ffffff"], [[x + dx + 1, y + 6, 3], [x + dx + 1 + side, y + 15, 0.8]]));
    });
  });
  p.outline();
}
