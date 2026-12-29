import { disc, outline, rect, type Ctx } from "./pixels";
import { BOSS, drawReactBoss } from "./react-boss";

export type DrawBoss = (ctx: Ctx, frame: number, hurt?: boolean) => void;

const ink = "#160b28";
const bob = (frame: number) => [0, 1, 1, 0, -1, -1][frame % 6];

/** Olhos inclinados para o centro; arregalam em vermelho ao levar um golpe. */
function eyes(ctx: Ctx, cx: number, y: number, gap: number, color: string, hurt: boolean) {
  [-1, 1].forEach((side) => {
    const x = cx + side * gap - 2;
    rect(ctx, hurt ? "#ff6b8b" : color, x, y, 5, 4);
    if (hurt) return;
    rect(ctx, ink, x + (side < 0 ? 2 : 1), y + 1, 2, 3);
    rect(ctx, ink, x + (side < 0 ? 3 : 0), y, 2, 1);
  });
}
function fangs(ctx: Ctx, x: number, y: number, w: number, h: number) {
  rect(ctx, ink, x, y, w, h);
  for (let i = 1; i < w - 1; i += 4) {
    rect(ctx, "#ffffff", x + i, y, 2, 2);
    rect(ctx, "#ffffff", x + i + 1, y + h - 1, 2, 1);
  }
}

/** Laravel: dragão ferreiro. */
const forgeDragon: DrawBoss = (ctx, frame, hurt = false) => {
  const y = bob(frame);
  const flap = frame % 4 > 1 ? 3 : 0;
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 24; i++) {
      const top = 26 - Math.floor(i * 0.8) + (flap * i) / 12 + y;
      const length = 24 - Math.floor(i / 3) - (i % 8 < 2 ? 0 : 5);
      rect(ctx, i % 8 < 2 ? "#a3231f" : "#ff8a4c", 42 + side * (12 + i), top, 1, length);
      rect(ctx, "#a3231f", 42 + side * (12 + i), top, 1, 2);
    }
  });
  // Cauda, corpo e barriga
  for (let i = 0; i < 22; i++) rect(ctx, "#c93127", 52 + i, 66 - Math.floor((i * i) / 40), 3, 6 - Math.floor(i / 5));
  disc(ctx, "#a3231f", 42, 54, 17, 17);
  disc(ctx, "#e2452f", 41, 53, 15, 15);
  disc(ctx, "#ffc27a", 41, 57, 9, 11);
  for (let i = 0; i < 4; i++) rect(ctx, "#e89a52", 34, 50 + i * 5, 15, 1);
  [30, 47].forEach((x) => {
    rect(ctx, "#a3231f", x, 68, 9, 5);
    [0, 3, 6].forEach((d) => rect(ctx, "#ffffff", x + d, 72, 2, 2));
  });
  // Cabeça
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 9; i++) rect(ctx, i > 5 ? "#ffffff" : "#ffc27a", 42 + side * (9 + Math.floor(i / 2)) - 2, 16 - i + y, 4 - Math.floor(i / 4), 1);
  });
  disc(ctx, "#a3231f", 42, 26 + y, 15, 12);
  disc(ctx, "#e2452f", 41, 25 + y, 13, 10);
  rect(ctx, "#ff8a4c", 33, 17 + y, 8, 2);
  eyes(ctx, 42, 21 + y, 6, "#ffe08a", hurt);
  disc(ctx, "#ff8a4c", 42, 32 + y, 10, 5);
  rect(ctx, "#a3231f", 37, 29 + y, 2, 2);
  rect(ctx, "#a3231f", 45, 29 + y, 2, 2);
  fangs(ctx, 34, 33 + y, 17, 4);
  if (frame % 8 > 4 && !hurt) {
    rect(ctx, "#ffe08a", 24, 34 + y, 7, 3);
    rect(ctx, "#ffb627", 20, 33 + y, 5, 5);
    rect(ctx, "#ff6a2c", 17, 35 + y, 3, 3);
  }
  // Martelo
  rect(ctx, "#6b4a3a", 18, 48 - y, 3, 20);
  rect(ctx, "#8f87ab", 12, 44 - y, 15, 8);
  rect(ctx, "#cfcadf", 12, 44 - y, 15, 2);
  disc(ctx, "#e2452f", 20, 60 - y, 4, 3);
  outline(ctx);
};

/** PHP: mamute ancestral. */
const elderMammoth: DrawBoss = (ctx, frame, hurt = false) => {
  const y = bob(frame);
  const [dark, base, light] = ["#3d4275", "#6a70b5", "#9aa0e0"];
  [22, 33, 48, 59].forEach((x, i) => {
    rect(ctx, i % 2 ? base : dark, x, 56, 9, 17);
    [0, 3, 6].forEach((d) => rect(ctx, "#e6e1f2", x + d, 71, 2, 2));
  });
  disc(ctx, dark, 47, 42, 26, 21);
  disc(ctx, base, 47, 40, 24, 18);
  disc(ctx, light, 50, 28, 14, 6);
  for (let i = 0; i < 48; i += 3) rect(ctx, i % 2 ? dark : base, 23 + i, 54 + (i % 4), 2, 7);
  // Cabeça, topete e orelhas
  disc(ctx, dark, 27, 33 + y, 17, 17);
  disc(ctx, base, 27, 32 + y, 15, 15);
  for (let i = 0; i < 14; i++) rect(ctx, i % 3 ? light : base, 20 + i, 13 + (i % 4) + y, 2, 8);
  disc(ctx, dark, 45, 34 + y, 8, 12);
  disc(ctx, light, 45, 34 + y, 5, 9);
  eyes(ctx, 24, 27 + y, 7, "#ffe08a", hurt);
  // Tromba
  for (let i = 0; i < 28; i++) {
    const x = 20 - Math.round(Math.sin(i / 8) * 7) + (i > 20 ? -(i - 20) : 0);
    rect(ctx, i % 5 ? base : dark, x, 37 + Math.min(i, 24) + y, 8 - Math.floor(i / 9), 2);
  }
  // Presas
  [[31, 1], [12, 0]].forEach(([x, front]) => {
    for (let i = 0; i < 16; i++) rect(ctx, front ? "#fff8e0" : "#d9cfae", x - Math.floor((i * i) / 18), 44 + i - Math.floor((i * i) / 22) + y, 4, 3);
  });
  outline(ctx);
};

/** Spring Boot: guardião da primavera, uma árvore desperta. */
const springTreant: DrawBoss = (ctx, frame, hurt = false) => {
  const y = bob(frame);
  const [bark, barkDark, barkLight] = ["#7a4e36", "#54331f", "#a5744f"];
  for (let i = 0; i < 6; i++) rect(ctx, i % 2 ? bark : barkDark, 22 + i * 7, 68 + (i % 3), 9, 5);
  rect(ctx, barkDark, 29, 34, 27, 38);
  rect(ctx, bark, 30, 34, 22, 38);
  [34, 41, 47].forEach((x) => rect(ctx, barkLight, x, 38, 1, 30));
  // Braços de galho
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 20; i++) rect(ctx, i % 3 ? bark : barkLight, 42 + side * (13 + i), 46 - Math.floor(i / 2) + side * y, 2, 5 - Math.floor(i / 7));
    disc(ctx, "#4c9b3f", 42 + side * 34, 35 + side * y, 6, 5);
    disc(ctx, "#8bd45f", 41 + side * 34, 33 + side * y, 3, 2);
  });
  // Copa
  ([[22, 24, 13], [60, 24, 13], [32, 15, 13], [51, 14, 13], [42, 20, 16]] as const).forEach(([x, cy, r]) => disc(ctx, "#2f7336", x, cy + y, r, r - 2));
  ([[22, 21, 10], [59, 21, 10], [33, 12, 9], [50, 11, 9], [42, 17, 12]] as const).forEach(([x, cy, r]) => disc(ctx, "#5cb34a", x, cy + y, r, r - 3));
  ([[19, 17], [31, 8], [48, 7], [58, 16], [40, 12]] as const).forEach(([x, cy]) => rect(ctx, "#a5e06f", x, cy + y, 5, 2));
  ([[26, 23], [38, 9], [54, 20], [64, 26], [46, 24], [16, 27]] as const).forEach(([x, cy], i) => {
    rect(ctx, i % 2 ? "#ff9ecb" : "#ffffff", x, cy + y, 4, 4);
    rect(ctx, "#ffe08a", x + 1, cy + 1 + y, 2, 2);
  });
  rect(ctx, barkDark, 32, 40, 8, 3);
  rect(ctx, barkDark, 44, 40, 8, 3);
  eyes(ctx, 42, 42, 6, "#c8ff7a", hurt);
  fangs(ctx, 34, 53, 17, 6);
  outline(ctx);
};

/** APIs REST: polvo dos endpoints, com um conector em cada tentáculo. */
const endpointKraken: DrawBoss = (ctx, frame, hurt = false) => {
  const y = bob(frame);
  const [dark, base, light] = ["#0f5a66", "#1f9aa0", "#7fe3d8"];
  [-34, -23, -12, 12, 23, 34].forEach((reach, i) => {
    let [px, py] = [42, 46];
    for (let k = 0; k <= 26; k++) {
      const t = k / 26;
      px = 42 + reach * Math.sin((t * Math.PI) / 2) + Math.sin(frame * 0.7 + i + t * 4) * 2 * t;
      py = 44 + y + t * (23 - (Math.abs(reach) > 30 ? 13 : 0)) + Math.sin(t * Math.PI) * 5;
      rect(ctx, k % 4 ? base : dark, px - 3, py, 7 - Math.floor(t * 3), 4);
      if (k % 5 === 2) rect(ctx, light, px - 2, py + 2, 2, 1);
    }
    rect(ctx, "#e6e1f2", px - 4, py + 2, 8, 5);
    rect(ctx, ["#6ee07a", "#ffb627", "#5fe0ff", "#ff8ae0", "#ffe08a", "#ff6b6b"][i], px - 4, py + 2, 8, 2);
    rect(ctx, "#8f87ab", px - 3, py + 7, 2, 2);
    rect(ctx, "#8f87ab", px + 1, py + 7, 2, 2);
  });
  disc(ctx, dark, 42, 28 + y, 21, 22);
  disc(ctx, base, 41, 27 + y, 19, 20);
  disc(ctx, light, 34, 15 + y, 6, 3);
  [[52, 13], [56, 20], [28, 24]].forEach(([x, cy]) => rect(ctx, dark, x, cy + y, 3, 3));
  eyes(ctx, 42, 27 + y, 8, "#fff3b0", hurt);
  // Chaves de JSON no lugar da boca
  fangs(ctx, 35, 38 + y, 15, 5);
  outline(ctx);
};

/** Node.js: golem do event loop, com um anel que nunca para. */
const loopGolem: DrawBoss = (ctx, frame, hurt = false) => {
  const y = bob(frame);
  const [dark, base, light, glow] = ["#2c3a36", "#4d625a", "#7f988c", "#9be04a"];
  const ring = (front: boolean) => {
    for (let i = 0; i < 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      if (Math.sin(t) > 0 !== front) continue;
      const on = (i + frame * 5) % 30 < 18;
      rect(ctx, on ? glow : "#3f7a2c", 42 + Math.cos(t) * 39, 50 + Math.sin(t) * 9 - y, 3, front ? 3 : 2);
    }
  };
  ring(false);
  [27, 45].forEach((x) => {
    rect(ctx, dark, x, 60, 12, 13);
    rect(ctx, base, x, 60, 9, 11);
  });
  rect(ctx, dark, 24, 32 + y, 37, 30);
  rect(ctx, base, 25, 32 + y, 32, 27);
  rect(ctx, light, 26, 33 + y, 12, 2);
  rect(ctx, dark, 34, 47 + y, 1, 11);
  // Núcleo
  disc(ctx, dark, 42, 45 + y, 8, 8);
  disc(ctx, glow, 42, 45 + y, 6, 6);
  disc(ctx, "#e8ffb0", 41, 44 + y, 3, 3);
  // Braços e punhos
  [-1, 1].forEach((side) => {
    const x = 42 + side * 26;
    disc(ctx, dark, x, 37 - y, 9, 8);
    disc(ctx, base, x - 1, 36 - y, 7, 6);
    rect(ctx, dark, x - 5, 44 - y, 10, 12);
    rect(ctx, light, x - 4, 45 - y, 3, 9);
    disc(ctx, dark, x, 60 - y, 8, 7);
    disc(ctx, base, x - 1, 59 - y, 6, 5);
    rect(ctx, glow, x - 2, 36 - y, 4, 2);
  });
  // Cabeça e cristais
  [[31, 6, 9], [40, 1, 13], [49, 5, 10]].forEach(([x, top, h]) => {
    rect(ctx, "#5fae2c", x, top + 2 + y, 6, h);
    rect(ctx, glow, x + 1, top + y, 3, h);
  });
  rect(ctx, dark, 29, 13 + y, 27, 20);
  rect(ctx, base, 30, 13 + y, 23, 17);
  rect(ctx, light, 31, 14 + y, 9, 2);
  eyes(ctx, 42, 19 + y, 6, "#d8ff8a", hurt);
  fangs(ctx, 35, 26 + y, 14, 4);
  ring(true);
  outline(ctx);
};

/** Python: serpente anciã, enrolada em três voltas. */
const elderSerpent: DrawBoss = (ctx, frame, hurt = false) => {
  const sway = Math.round(Math.sin(frame * 0.5) * 2);
  const [dark, base, light, belly] = ["#1f3f73", "#3673b5", "#74aeea", "#ffd95a"];
  ([[42, 65, 35, 8], [43, 55, 28, 8], [41, 46, 20, 7]] as const).forEach(([x, y, rx, ry], ringIndex) => {
    disc(ctx, ink, x, y + 1, rx + 1, ry + 1);
    disc(ctx, dark, x, y, rx, ry);
    disc(ctx, base, x, y - 2, rx - 1, ry - 2);
    for (let i = -rx + 5; i < rx - 4; i += 8) {
      const drop = Math.round(Math.sqrt(1 - (i * i) / (rx * rx)) * (ry - 3));
      rect(ctx, belly, x + i, y + drop - 2, 5, 3);
      rect(ctx, ringIndex % 2 ? light : dark, x + i + 1, y - 4, 4, 2);
    }
  });
  // Pescoço
  for (let i = 0; i < 26; i++) {
    const x = 38 + Math.round(Math.sin(i / 7) * 4) + Math.round((sway * i) / 26);
    rect(ctx, dark, x - 2, 45 - i, 15, 2);
    rect(ctx, base, x, 45 - i, 11, 2);
    rect(ctx, i % 4 < 2 ? belly : "#e0b53a", x - 1, 45 - i, 5, 2);
  }
  // Capelo e cabeça
  const x = 41 + sway;
  disc(ctx, dark, x, 21, 19, 13);
  disc(ctx, base, x, 20, 17, 11);
  [-12, 11].forEach((d) => {
    disc(ctx, belly, x + d, 20, 3, 5);
    disc(ctx, dark, x + d, 20, 1, 3);
  });
  disc(ctx, dark, x, 15, 12, 11);
  disc(ctx, light, x, 13, 10, 8);
  disc(ctx, base, x, 15, 10, 8);
  // Coroa de anciã
  [-7, -1, 5].forEach((d, i) => {
    rect(ctx, belly, x + d, 2 + (i % 2 ? -1 : 1), 3, 5);
    rect(ctx, "#ff6b8b", x + d + 1, 3 + (i % 2 ? -1 : 1), 1, 1);
  });
  rect(ctx, belly, x - 7, 6, 15, 2);
  eyes(ctx, x, 12, 5, "#fff3b0", hurt);
  fangs(ctx, x - 6, 19, 13, 4);
  if (frame % 6 < 3) {
    rect(ctx, "#ff6b8b", x, 23, 2, 6);
    rect(ctx, "#ff6b8b", x - 2, 28, 2, 3);
    rect(ctx, "#ff6b8b", x + 2, 28, 2, 3);
  }
  outline(ctx);
};

/** Criaturas originais, uma por tecnologia. As chaves são ids de `skills.json`. */
export const bossSprites: Record<string, DrawBoss> = {
  react: drawReactBoss,
  laravel: forgeDragon,
  php: elderMammoth,
  "spring-boot": springTreant,
  rest: endpointKraken,
  nodejs: loopGolem,
  python: elderSerpent,
};
export { BOSS };
