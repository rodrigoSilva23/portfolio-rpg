import { type Draw, type Pixels, type Ramp } from "./pixels";

/** Ícones do inventário: seções, grupos e tecnologias sem boss. Viram public/journey/items.png com `npm run art`. */
export const ITEM = 32;

const gold = ["#6b3a1c", "#a8642a", "#e09a34", "#ffd44a", "#fff3b0"];
const steel = ["#2c2f55", "#565c8c", "#8f97c4", "#c9d0ee", "#ffffff"];
const wood = ["#3a1e18", "#5e3626", "#8a5638", "#b57c4e", "#dca86e"];
const paper = ["#8a6242", "#c09868", "#e6cc98", "#f8e8c0", "#fffbe8"];
const red = ["#4a0d28", "#8c1c3c", "#cc3448", "#f2605c", "#ffa890"];
const blue = ["#14205c", "#22409c", "#3a70d8", "#62a8f4", "#b4e4ff"];
const green = ["#123c34", "#1f6444", "#3a9a50", "#74cc60", "#c8f48c"];
const purple = ["#2a1060", "#4c1a9c", "#7f3ae0", "#b070ff", "#e4c4ff"];
const dark = ["#0c0a1c", "#1a1836", "#2c2a52", "#484678", "#7a78ac"];
const INKY = "#160b28";

const box = (p: Pixels, ramp: Ramp, x: number, y: number, w: number, h: number) =>
  p.poly(ramp, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

function gear(p: Pixels, ramp: Ramp, cx: number, cy: number, r: number) {
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    p.ball(ramp, cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 2.4, 2.4, undefined, 4);
  }
  p.ball(ramp, cx, cy, r);
  p.disc(INKY, cx, cy, r * 0.36);
}

function phone(p: Pixels, glow: Ramp) {
  box(p, dark, 9, 3, 13, 25);
  box(p, glow, 11, 6, 9, 17);
  p.rect("#c9d0ee", 14, 25, 3, 2);
  p.line("#ffffff", 12, 11, 15, 8);
}

function drum(p: Pixels, ramp: Ramp) {
  [23, 16, 9].forEach((y) => {
    box(p, ramp, 6, y - 1, 20, 5);
    p.disc(ramp[0], 16, y + 4, 10, 2);
    p.disc(ramp[2], 16, y + 3, 10, 2);
  });
  p.disc(ramp[4], 16, 7, 10, 3);
  p.disc(ramp[3], 16, 7, 7, 1.5);
}

const drawings = {
  // Seções
  projects: (p) => {
    box(p, wood, 4, 13, 24, 14);
    p.ball(wood, 16, 13, 12, 7, undefined, 3);
    [6, 24].forEach((x) => box(p, gold, x, 7, 2, 20));
    p.rect(INKY, 4, 14, 25);
    box(p, gold, 13, 12, 6, 7);
    p.rect(INKY, 16, 15, 1, 3);
  },
  stack: (p) => {
    p.limb(steel, [[25, 5, 1.6], [12, 18, 2.6]]);
    p.line("#ffffff", 24, 5, 12, 17);
    p.limb(gold, [[7, 15, 1.6], [16, 24, 1.6]]);
    p.limb(wood, [[10, 21, 1.6], [6, 25, 1.6]]);
    p.ball(red, 5, 27, 2.6);
  },
  experience: (p) => {
    p.poly(paper, [[3, 7], [11, 4], [20, 7], [28, 4], [28, 25], [20, 28], [11, 25], [3, 28]]);
    p.line(paper[1], 11, 5, 11, 24);
    p.line(paper[1], 20, 8, 20, 27);
    [[6, 23], [9, 20], [12, 19], [15, 17], [17, 14]].forEach(([x, y]) => p.rect("#8a5638", x, y, 2, 1));
    p.line(red[2], 20, 9, 25, 14, 2);
    p.line(red[2], 25, 9, 20, 14, 2);
    p.ball(green, 7, 11, 2.5);
  },
  contact: (p) => {
    box(p, paper, 3, 8, 26, 17);
    p.line(paper[0], 3, 25, 13, 16);
    p.line(paper[0], 29, 25, 19, 16);
    p.line(paper[0], 3, 9, 16, 19);
    p.line(paper[0], 29, 9, 16, 19);
    p.ball(red, 16, 18, 4);
    p.dot(red[4], 15, 16);
  },
  // Grupos
  ai: (p) => {
    p.poly(purple, [[16, 2], [27, 11], [24, 25], [16, 30], [8, 25], [5, 11]]);
    p.line(purple[4], 16, 3, 7, 11);
    p.line(purple[1], 16, 29, 24, 25);
    p.ball(["#c9d0ee", "#ffffff"], 16, 16, 7, 5);
    p.disc("#3a70d8", 16, 16, 3.4);
    p.disc(INKY, 16, 16, 1.5);
    p.rect("#ffffff", 14, 14, 2, 2);
  },
  backend: (p) => gear(p, gold, 16, 16, 9.5),
  frontend: (p) => {
    p.limb(wood, [[5, 27, 1.8], [18, 14, 1.8]]);
    p.poly(gold, [[21, 3], [23, 9], [29, 11], [23, 13], [21, 19], [19, 13], [13, 11], [19, 9]]);
    p.rect("#ffffff", 20, 10, 2, 2);
  },
  mobile: (p) => phone(p, blue),
  infra: (p) => {
    [4, 12, 20].forEach((y, i) => {
      box(p, steel, 5, y, 22, 7);
      p.rect(INKY, 8, y + 3, 10, 2);
      p.rect(["#6ee07a", "#ffe08a", "#6ee07a"][i], 22, y + 3, 2, 2);
    });
  },
  architecture: (p) => {
    box(p, steel, 5, 25, 22, 3);
    [8, 14, 20].forEach((x) => box(p, steel, x, 13, 4, 12));
    p.poly(steel, [[16, 3], [28, 12], [4, 12]]);
    p.disc(gold[3], 16, 9, 1.5);
  },
  // Tecnologias sem boss
  gemini: (p) => {
    // Dois cristais gêmeos
    ([[11, blue], [21, purple]] as const).forEach(([x, tones], i) => {
      p.poly(tones, [[x, 3 + i * 4], [x + 5, 11 + i * 4], [x + 3, 24 + i * 2], [x, 27 + i * 2], [x - 3, 24 + i * 2], [x - 5, 11 + i * 4]]);
      p.line("#ffffff", x - 1, 7 + i * 4, x - 3, 13 + i * 4);
      p.line(tones[0], x + 1, 9 + i * 4, x + 1, 24 + i * 2);
    });
  },
  ocr: (p) => {
    box(p, paper, 7, 3, 18, 26);
    [7, 11, 21, 25].forEach((y, i) => p.rect("#8a6242", 10, y, [12, 9, 11, 7][i], 1));
    p.rect("#6ee07a66", 3, 13, 26, 6);
    p.rect("#6ee07a", 3, 16, 26);
    p.rect("#e8ffb0", 5, 15, 22);
    p.rect(INKY, 11, 17, 3, 2);
    p.rect(INKY, 16, 17, 5, 2);
  },
  rag: (p) => {
    // Livro que responde num balão
    p.poly(blue, [[3, 17], [15, 20], [15, 30], [3, 27]]);
    p.poly(blue, [[29, 17], [17, 20], [17, 30], [29, 27]]);
    p.poly(paper.slice(2), [[5, 15], [16, 18], [16, 28], [5, 25]]);
    p.poly(paper.slice(2), [[27, 15], [16, 18], [16, 28], [27, 25]]);
    p.rect(paper[1], 16, 18, 1, 10);
    p.poly(purple, [[6, 2], [26, 2], [26, 12], [18, 12], [15, 16], [14, 12], [6, 12]]);
    [10, 15, 20].forEach((x) => p.rect("#ffffff", x, 6, 3, 3));
  },
  nestjs: (p) => {
    // Escudo com um felino
    p.poly(red, [[5, 5], [27, 5], [27, 17], [16, 29], [5, 17]]);
    p.poly(steel, [[10, 8], [13, 11], [19, 11], [22, 8], [22, 17], [16, 22], [10, 17]]);
    p.rect(INKY, 12, 14, 2, 2);
    p.rect(INKY, 18, 14, 2, 2);
    p.rect(red[1], 15, 18, 2, 1);
  },
  codeigniter: (p) => {
    p.poly(red, [[17, 2], [21, 10], [26, 16], [24, 25], [16, 29], [8, 25], [6, 17], [11, 12], [12, 7]]);
    p.poly(gold, [[17, 13], [21, 20], [19, 27], [13, 27], [11, 21]]);
    p.ball(["#ffd44a", "#fff3b0", "#ffffff"], 16, 24, 2.6, 3);
  },
  adianti: (p) => {
    box(p, blue, 6, 4, 20, 24);
    box(p, paper, 9, 24, 17, 3);
    p.rect(blue[0], 9, 4, 1, 20);
    p.poly(gold, [[18, 8], [23, 19], [20, 19], [18, 14], [16, 19], [13, 19]]);
  },
  celery: (p) => {
    [[11, 27, 8, 9], [16, 28, 16, 7], [21, 27, 24, 9]].forEach(([x0, y0, x1, y1]) => p.limb(green.slice(1), [[x0, y0, 3], [x1, y1, 2]]));
    [[7, 8], [12, 5], [17, 5], [22, 5], [25, 9]].forEach(([x, y]) => p.ball(green, x, y, 4));
    p.limb(red, [[9, 22, 1.4], [23, 22, 1.4]]);
  },
  nextjs: (p) => {
    p.ball(dark, 16, 16, 12);
    box(p, ["#c9d0ee", "#ffffff"], 11, 10, 2, 12);
    p.line("#ffffff", 12, 10, 22, 24, 2);
    box(p, ["#8f97c4", "#ffffff"], 20, 10, 2, 8);
  },
  angular: (p) => {
    p.poly(red, [[16, 2], [28, 7], [26, 23], [16, 30], [6, 23], [4, 7]]);
    p.line("#ffffff", 16, 7, 10, 22, 2);
    p.line("#ffffff", 16, 7, 22, 22, 2);
    p.rect("#ffffff", 12, 17, 8, 2);
  },
  jquery: (p) => {
    box(p, paper, 7, 6, 18, 20);
    [5, 26].forEach((y) => p.limb(wood, [[6, y, 2.4], [26, y, 2.4]]));
    [10, 14, 18, 22].forEach((y, i) => p.rect(blue[1], 10, y - 1, [12, 9, 11, 6][i], 1));
  },
  "react-native": (p) => {
    phone(p, dark.slice(1));
    p.ring("#62dafb", 15, 14, 4, 1.6);
    p.ring("#62dafb", 15, 14, 1.6, 5);
    p.dot("#ffffff", 15, 14);
  },
  flutter: (p) => {
    p.poly(blue, [[27, 3], [27, 16], [14, 20], [10, 8]]);
    p.line(blue[0], 27, 3, 14, 20);
    p.line(blue[4], 10, 8, 26, 15);
    p.line("#fff3b0", 14, 20, 9, 24);
    p.line("#fff3b0", 9, 24, 11, 28);
    p.line("#fff3b0", 11, 28, 5, 29);
    p.ball(red, 9, 24, 2, 1.6);
  },
  mysql: (p) => drum(p, blue),
  docker: (p) => {
    p.ball(blue, 14, 22, 11, 7);
    p.limb(blue, [[23, 21, 3], [28, 14, 1.6]]);
    p.limb(blue, [[28, 14, 1.4], [25, 12, 1.4]]);
    [[7, 12], [12, 12], [17, 12], [12, 7]].forEach(([x, y]) => {
      box(p, gold, x, y, 4, 4);
      p.rect(INKY, x + 4, y, 1, 5);
    });
    p.rect(INKY, 7, 21, 2, 2);
  },
  microservices: (p) => {
    p.line(steel[2], 16, 8, 7, 23, 2);
    p.line(steel[2], 16, 8, 25, 23, 2);
    p.line(steel[2], 7, 24, 25, 24, 2);
    p.ball(gold, 16, 8, 5);
    p.ball(green, 7, 23, 5);
    p.ball(purple, 25, 23, 5);
  },
  events: (p) => {
    p.ball(gold, 16, 27, 3);
    p.poly(gold, [[12, 6], [20, 6], [24, 14], [24, 20], [28, 25], [4, 25], [8, 20], [8, 14]]);
    p.ball(gold, 16, 5, 2.4);
    p.line(gold[0], 5, 23, 27, 23);
    p.line("#ffffff", 12, 10, 11, 17);
  },
  scrum: (p) => {
    p.limb(wood, [[8, 3, 1.4], [8, 29, 1.4]]);
    p.poly(purple, [[10, 4], [28, 6], [23, 12], [28, 18], [10, 18]]);
    p.line("#ffffff", 13, 11, 16, 14, 2);
    p.line("#ffffff", 16, 14, 20, 8, 2);
  },
  // Recompensas da jornada
  amulet: (p) => {
    // Átomo do React: três órbitas e o núcleo, no cordão
    [-1, 1].forEach((side) => p.line(gold[3], 16 + side * 9, 1, 16 + side * 3, 7));
    p.disc("#101c3c", 16, 18, 13, 12);
    [0, 1, 2].forEach((orbit) => {
      const tilt = (orbit / 3) * Math.PI;
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2;
        const [x, y] = [Math.cos(a) * 11.5, Math.sin(a) * 4.2];
        p.dot("#61dafb", Math.round(16 + x * Math.cos(tilt) - y * Math.sin(tilt)), Math.round(18 + x * Math.sin(tilt) + y * Math.cos(tilt)));
      }
    });
    p.ball(["#37abe0", "#86e8ff", "#ffffff"], 16, 18, 2.6);
  },
  dragon: (p) => {
    // Ovo rachado, com o filhote espiando
    p.ball(paper, 16, 19, 10, 11);
    [[10, 24], [21, 21], [17, 27]].forEach(([x, y]) => p.ball(["#a82424", "#d43c2a", "#f0623a"], x, y, 2));
    p.poly(INKY, [[6, 15], [10, 18], [13, 14], [16, 18], [20, 14], [23, 18], [26, 15], [24, 8], [16, 5], [8, 8]]);
    p.ball(["#761620", "#a82424", "#d43c2a", "#f0623a", "#ff9a5c"], 16, 11, 8, 6);
    [10, 22].forEach((x) => p.poly(gold, [[x - 2, 7], [x, 1], [x + 2, 7]]));
    [12, 19].forEach((x) => {
      p.rect("#ffffff", x, 9, 3, 4);
      p.rect(INKY, x + 1, 10, 2, 3);
    });
  },
  cape: (p) => {
    // Manto do PHP, com a tag de abertura bordada
    p.poly(["#3b2f7d", "#5a48ac", "#7f6cd4", "#a99af0"], [[8, 7], [24, 7], [30, 28], [23, 27], [16, 30], [9, 27], [2, 28]]);
    for (let x = 7; x < 27; x += 3) p.ball(["#a9b2e0", "#dfe4fa", "#ffffff"], x, 6 + (x % 2), 3);
    [0, 1].forEach((d) => {
      p.line("#ffffff", 13 + d, 13, 8 + d, 18);
      p.line("#ffffff", 8 + d, 18, 13 + d, 23);
    });
    p.rect("#ffd44a", 17, 12, 6, 2);
    p.rect("#ffd44a", 22, 13, 2, 4);
    p.rect("#ffd44a", 19, 17, 4, 2);
    p.rect("#ffd44a", 19, 18, 2, 3);
    p.rect("#ffd44a", 19, 23, 2, 2);
  },
  shield: (p) => {
    // Hexágono do Spring Boot, com o símbolo de ligar
    p.poly(steel, [[16, 2], [29, 9], [29, 23], [16, 30], [3, 23], [3, 9]]);
    p.poly(["#2c7c38", "#4ca544", "#6db33f", "#82cc52"], [[16, 5], [26, 11], [26, 21], [16, 27], [6, 21], [6, 11]]);
    p.ring("#ffffff", 16, 17, 6, 6, 2);
    p.rect("#6db33f", 13, 9, 7, 5);
    p.rect("#ffffff", 15, 9, 2, 8);
  },
  gloves: (p) => {
    // GET puxa (seta para baixo) e POST envia (seta para cima)
    ([[9, 0, ["#0f4a34", "#1c7a4c", "#35b06a", "#74e09a", "#d0ffdc"], 1], [22, 5, ["#6b3410", "#b05c18", "#ec9430", "#ffc25c", "#fff0b8"], -1]] as const).forEach(([x, y, tones, way]) => {
      [-4, -1, 2, 5].forEach((d, i) => p.limb(tones, [[x + d - 1, 13 + y, 1.6], [x + d - 1, 6 + y - (i % 3 ? 2 : 0), 1.4]]));
      p.ball(tones, x, 14 + y, 6, 5);
      p.poly(steel, [[x - 5, 19 + y], [x + 5, 19 + y], [x + 6, 23 + y], [x - 6, 23 + y]]);
      p.rect("#ffffff", x - 1, 10 + y, 2, 8);
      [1, 2, 3].forEach((k) => p.rect("#ffffff", x - k, 14 + y + way * (4 - k), k * 2, 1));
    });
  },
  boots: (p) => {
    // Verde do Node.js, com o hexágono no cano
    [[2, 2], [14, 7]].forEach(([x, y]) => {
      box(p, ["#24332f", "#3a4e46", "#566f62", "#7f9a87"], x + 1, y, 9, 14);
      p.ball(["#24332f", "#3a4e46", "#566f62", "#7f9a87"], x + 8, y + 17, 7, 4, undefined, 3);
      p.rect("#8fe04a", x + 1, y + 20, 15, 2);
      p.rect("#f2ffc4", x + 4, y + 20, 4);
      p.poly("#8fe04a", [[x + 5, y + 2], [x + 9, y + 4], [x + 9, y + 9], [x + 5, y + 11], [x + 2, y + 9], [x + 2, y + 4]]);
      p.rect("#24332f", x + 5, y + 5, 2, 3);
    });
  },
  crown: (p) => {
    // Azul e amarelo do Python, com o relógio do Celery Beat
    p.poly(["#1c3c68", "#2f6299", "#4584b6", "#7fb8e4"], [[4, 27], [3, 9], [9, 16], [16, 4], [16, 27]]);
    p.poly(["#b07c1c", "#e8b830", "#ffde57", "#fff3b0"], [[16, 27], [16, 4], [23, 16], [29, 9], [28, 27]]);
    p.disc(INKY, 16, 19, 6.5);
    p.disc("#ffffff", 16, 19, 5);
    p.line(INKY, 16, 19, 16, 16);
    p.line(INKY, 16, 19, 18, 20);
  },
  "oracle-eye": (p) => {
    // O olho da IA lendo um documento
    p.poly(paper, [[5, 2], [22, 2], [27, 7], [27, 30], [5, 30]]);
    p.poly(paper[1], [[22, 2], [27, 7], [22, 7]]);
    [5, 8].forEach((y) => p.rect("#6a5a8c", 8, y, y > 5 ? 15 : 11, 1));
    [24, 27].forEach((y) => p.rect("#6a5a8c", 8, y, y > 24 ? 10 : 16, 1));
    p.ball(["#4c1a9c", "#7f3ae0", "#b070ff"], 16, 16, 11, 7);
    p.ball(["#c4cdf0", "#ffffff"], 16, 16, 8.5, 5);
    p.disc("#4a80ea", 16, 16, 4);
    p.disc(INKY, 16, 16, 2);
    p.rect("#ffffff", 14, 13, 2, 2);
  },
  // Prêmio de quem acha todos os segredos do mapa
  glasses: (p) => {
    [9, 23].forEach((x) => {
      p.ball(["#2c7a2c", "#57b83a", "#8fe04a", "#d8ff9a"], x, 16, 7.5, 7, undefined, 4);
      p.poly(["#0c2418", "#123c28", "#1c5a38"], [[x - 5, 11], [x + 5, 11], [x + 5, 21], [x - 5, 21]]);
    });
    p.rect("#8fe04a", 15, 14, 3, 2);
    // Um ">_" em cada lente
    p.line("#8fe04a", 6, 13, 8, 15);
    p.line("#8fe04a", 8, 15, 6, 17);
    p.rect("#d8ff9a", 10, 18, 3, 1);
    p.line("#ffffff", 21, 18, 26, 13);
  },
} satisfies Record<string, (p: Pixels) => void>;

export type ItemId = keyof typeof drawings;
export const itemIds = Object.keys(drawings) as ItemId[];
export const drawItem = (id: ItemId): Draw => (p) => {
  drawings[id](p);
  p.outline(INKY);
};
