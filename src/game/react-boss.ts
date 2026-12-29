import { disc, outline, rect, type Ctx } from "./pixels";

export const BOSS = { width: 84, height: 76 };

const cyan = "#5fe0ff";
const teal = "#2ea3d6";
const deep = "#1d4c8f";
const night = "#16305f";

/** Guardião atômico: um núcleo vivo preso a três órbitas. Criatura original, não o logotipo. */
export function drawReactBoss(ctx: Ctx, frame: number, hurt = false) {
  const cx = 42;
  const cy = 39 + [0, 1, 1, 0, -1, -1][frame % 6];
  const orbit = (front: boolean) => {
    [0.35, 1.4, 2.45].forEach((angle, index) => {
      const at = (t: number) => {
        const [x, y] = [Math.cos(t) * 38, Math.sin(t) * 12];
        return [cx + x * Math.cos(angle) - y * Math.sin(angle), cy + (x * Math.sin(angle) + y * Math.cos(angle)) * 0.88];
      };
      for (let i = 0; i < 200; i++) {
        const t = (i / 200) * Math.PI * 2;
        if (Math.sin(t) > 0 !== front) continue;
        const [x, y] = at(t);
        rect(ctx, front ? cyan : teal, x, y, front ? 2 : 1, front ? 2 : 1);
      }
      const t = frame * 0.32 + index * 2.1;
      if (Math.sin(t) > 0 === front) {
        const [x, y] = at(t);
        disc(ctx, "#ffffff", Math.round(x), Math.round(y), 2);
        rect(ctx, "#ffd76a", x - 1, y - 1, 3, 3);
      }
    });
  };

  orbit(false);
  // Chifres
  for (let i = 0; i < 9; i++) {
    const w = 6 - Math.floor(i / 2);
    rect(ctx, i > 5 ? "#ffffff" : cyan, cx - 15 - Math.floor(i / 2), cy - 11 - i, w);
    rect(ctx, i > 5 ? "#ffffff" : cyan, cx + 16 + Math.floor(i / 2) - w, cy - 11 - i, w);
  }
  // Corpo
  disc(ctx, night, cx, cy, 17, 16);
  disc(ctx, deep, cx - 1, cy - 1, 15, 14);
  disc(ctx, teal, cx - 3, cy - 4, 11, 9);
  disc(ctx, deep, cx - 1, cy - 1, 11, 9);
  rect(ctx, cyan, cx - 10, cy - 10, 4, 2);
  rect(ctx, cyan, cx - 12, cy - 8, 2, 3);
  orbit(true);
  // O rosto fica à frente das órbitas
  const eye = hurt ? "#ff6b8b" : "#ffd76a";
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 6; i++) rect(ctx, eye, cx + side * (3 + i), cy - 4 - Math.floor(i / 2), 1, 5 + Math.floor(i / 2) - (i > 3 ? 1 : 0));
    if (!hurt) rect(ctx, "#160b28", cx + side * 5 - (side < 0 ? 1 : 0), cy - 3, 2, 3);
  });
  // Boca
  rect(ctx, "#160b28", cx - 8, cy + 5, 17, 5);
  for (let i = 0; i < 4; i++) {
    rect(ctx, "#ffffff", cx - 7 + i * 4, cy + 5, 3, 1);
    rect(ctx, "#ffffff", cx - 6 + i * 4, cy + 6, 1, 1);
    rect(ctx, "#ffffff", cx - 5 + i * 4, cy + 9, 2, 1);
  }
  // Garras soltas
  [-1, 1].forEach((side) => {
    const x = cx + side * 25;
    const y = cy + 12 + (frame % 4 > 1 ? side : -side);
    disc(ctx, deep, x, y, 5, 4);
    rect(ctx, teal, x - 3, y - 3, 4, 2);
    [-4, -1, 2].forEach((dx) => rect(ctx, "#ffffff", x + dx, y + 4, 2, 3));
  });
  outline(ctx);
}
