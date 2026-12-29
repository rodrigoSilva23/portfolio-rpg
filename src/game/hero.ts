import { outline, rect, type Ctx } from "./pixels";

export const HERO = { width: 28, height: 38 };
export type HeroPose = "idle" | "walk" | "cast";

const skin = "#a56b45";
const skinDark = "#7e4c30";
const hair = "#2b1c1a";
const fade = "#5b3a2b";
const polo = "#3563e0";
const poloDark = "#2443a8";
const poloLight = "#5b87f5";
const trousers = "#454f86";
const trousersDark = "#343c6b";
const shoe = "#c9935c";

/** Protagonista em três quartos, olhando para a direita. */
export function drawHero(ctx: Ctx, frame: number, pose: HeroPose) {
  const walk = pose === "walk";
  const stride = walk ? [0, 3, 0, -3][frame % 4] : 0;
  const bob = walk ? (frame % 2 ? 1 : 0) : frame % 8 === 7 ? 1 : 0;
  const px = (color: string, x: number, y: number, w = 1, h = 1) => rect(ctx, color, x + 2, y + 2 + bob, w, h);
  const leg = (color: string, x: number, shift: number) => {
    const lift = shift < 0 ? 1 : 0;
    rect(ctx, color, x + 2, 27, 5, 4);
    rect(ctx, color, x + 2 + Math.sign(shift), 30, 5, 2);
    rect(ctx, color, x + 2 + shift, 31, 4, 3 - lift);
    rect(ctx, shoe, x + 2 + shift, 34 - lift, 6, 2);
  };

  // Braço e perna de trás
  const swing = Math.sign(stride) * 2;
  if (pose === "cast") {
    px(poloDark, 17, 15, 4, 4);
    px(skinDark, 20, 14, 4, 3);
    px(skin, 23, 12, 2, 4);
  } else {
    px(poloDark, 17, 16, 3, 4);
    px(skinDark, 17 - swing / 2, 20, 2, 4);
  }
  leg(trousersDark, 12, -stride);
  leg(trousers, 7, stride);

  // Tronco
  px(polo, 6, 15, 13, 9);
  px(poloLight, 7, 16, 2, 5);
  px(poloDark, 17, 17, 2, 7);
  px(poloDark, 6, 23, 13);
  px(skin, 11, 14, 4, 3);
  px(poloDark, 9, 14, 2, 3);
  px(poloDark, 15, 14, 2, 3);
  px(poloDark, 13, 17, 1, 3);
  px("#120c1c", 7, 24, 11, 2);
  px("#e4e9f5", 12, 24, 3, 2);

  // Cabeça
  px(skin, 6, 3, 13, 11);
  px(skin, 7, 14, 11);
  px(hair, 7, 0, 10);
  px(hair, 6, 1, 13);
  px(hair, 5, 2, 14, 2);
  px(hair, 5, 4, 3, 2);
  px("#46302a", 9, 1, 5);
  px(fade, 5, 6, 2, 2);
  px(skin, 4, 7, 2, 3);
  px(skinDark, 5, 8);
  px(hair, 10, 6, 3);
  px(hair, 15, 6, 3);
  const blink = frame % 24 === 23;
  px(blink ? skinDark : "#ffffff", 10, 8, 3, 1);
  px(blink ? skinDark : "#ffffff", 15, 8, 3, 1);
  if (!blink) {
    px(hair, 11, 7, 2, 2);
    px(hair, 16, 7, 2, 2);
  }
  px(skinDark, 14, 9, 2);
  // Barba, bigode e sorriso
  px(fade, 6, 9, 2, 2);
  px(hair, 7, 11, 2, 3);
  px(hair, 9, 10, 9);
  px(hair, 18, 10, 1, 3);
  px(hair, 8, 13, 10, 2);
  px("#ffffff", 11, 11, 6);
  px("#c4685c", 12, 12, 4);

  // Braço da frente, com o relógio
  px(polo, 4, 15, 4, 5);
  px(poloDark, 4, 19, 4);
  px(skin, 4 + swing, 20, 3, 4);
  px("#e4e9f5", 4 + swing, 22, 3);
  px(skin, 4 + swing, 23, 3, 2);
  outline(ctx);
}
