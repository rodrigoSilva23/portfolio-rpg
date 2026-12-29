import { hash, INK, LOOP, type Pixels, type Ramp } from "./pixels";
import { drawOracle } from "./oracle";
import { BOSS, drawReactBoss } from "./react-boss";

export type DrawBoss = (p: Pixels, frame: number, hurt?: boolean) => void;

const bone: Ramp = ["#a08a76", "#d2c2a4", "#f4ead0", "#ffffff"];
/** Ângulo do quadro, com `turns` voltas por ciclo; números inteiros fazem a animação emendar. */
const angle = (frame: number, turns: number) => (frame / LOOP) * Math.PI * 2 * turns;
const sway = (frame: number, size = 2, turns = 2) => Math.round(Math.sin(angle(frame, turns)) * size);

/** Olhos inclinados para o centro; viram um X ao levar um golpe. */
function eyes(p: Pixels, cx: number, y: number, gap: number, iris: Ramp, hurt: boolean, brow: string) {
  [-1, 1].forEach((side) => {
    const x = (n: number) => cx + side * n;
    if (hurt) {
      for (const [color, size] of [[INK, 6], ["#ffffff", 2]] as const) {
        p.line(color, x(gap - 5), y - 5, x(gap + 5), y + 4, size);
        p.line(color, x(gap - 5), y + 4, x(gap + 5), y - 5, size);
      }
      return;
    }
    p.poly(INK, [[x(gap - 7), y - 1], [x(gap + 7), y - 8], [x(gap + 8), y + 3], [x(gap + 2), y + 7], [x(gap - 5), y + 5]]);
    p.poly(iris, [[x(gap - 5), y], [x(gap + 6), y - 6], [x(gap + 6), y + 2], [x(gap + 1), y + 5], [x(gap - 4), y + 3]]);
    p.rect(INK, x(gap) - 1, y - 3, 3, 7);
    p.dot("#ffffff", x(gap) - 1, y - 2);
    p.line(brow, x(gap - 8), y - 3, x(gap + 8), y - 11, 3);
  });
}
/** Boca aberta com presas em cima e embaixo. */
function jaws(p: Pixels, cx: number, y: number, w: number, h: number, inside = "#8a1f3a") {
  const half = w / 2;
  p.poly("#1f0712", [[cx - half, y], [cx + half, y], [cx + half - 4, y + h], [cx - half + 4, y + h]]);
  p.rect(inside, cx - half + 7, y + h - 4, w - 14, 3);
  const count = Math.floor(w / 6);
  for (let i = 0; i < count; i++) {
    const x = cx - half + 3 + (i * (w - 6)) / (count - 1);
    const long = i === 0 || i === count - 1 ? 3 : 0;
    p.poly(bone.slice(1), [[x - 3, y - 1], [x + 3, y - 1], [x, y + h * 0.45 + long]]);
    if (i && i < count - 1) p.poly(bone.slice(1), [[x - 2, y + h + 1], [x + 2, y + h + 1], [x, y + h * 0.65]]);
  }
}

/** Laravel: dragão ferreiro. */
const forgeDragon: DrawBoss = (p, frame, hurt = false) => {
  const y = sway(frame);
  const flap = Math.sin(angle(frame, 3)) * 9;
  const hide: Ramp = ["#4a0d18", "#761620", "#a82424", "#d43c2a", "#f0623a", "#ff9a5c"];
  const belly: Ramp = ["#a85a34", "#d98a4a", "#f5b868", "#ffdc94", "#fff2c4"];
  const web: Ramp = ["#5e1530", "#8c2238", "#c23f3c", "#ec7844", "#ffb060"];
  const steel: Ramp = ["#2e2c44", "#4b4a68", "#767594", "#a9a9c4", "#e2e2f2"];
  const scales = (x: number, py: number) => ((x + ((py >> 2) & 1) * 3) % 6 === 0 && py % 4 < 3 ? -0.14 : py % 4 === 0 ? -0.07 : 0);

  // Asas de couro com ossos
  [-1, 1].forEach((side) => {
    const at = (x: number, py: number): [number, number] => [84 + side * x, py + y];
    const tip = 22 - flap;
    p.part("#3a0a1c", (q) => {
      q.poly(web, [at(18, 74), at(34, 40 - flap / 2), at(74, tip), at(80, 58 - flap / 2), at(69, 62 - flap / 3), at(62, 84 - flap / 4), at(50, 78), at(40, 98), at(22, 96)], (x, py) => Math.sin((x * side + py * 0.4) * 0.5) * 0.06);
      const joint = at(34, 40 - flap / 2);
      [at(74, tip), at(80, 58 - flap / 2), at(62, 84 - flap / 4), at(40, 98)].forEach(([x, py]) => q.limb(hide, [[...joint, 3], [x, py, 1]]));
      q.limb(hide, [[...at(16, 74), 5], [...joint, 4]]);
      q.limb(bone, [[...joint, 2.5], [...at(31, 28 - flap / 2), 0.6]]);
    });
  });
  // Cauda com ponta de lança
  p.part("#3a0a1c", (q) => {
    const tail = sway(frame, 4, 2);
    q.limb(hide, [[98, 132, 13], [122, 136, 9], [142, 126, 6], [150 + tail, 108, 3]], scales);
    q.poly(web, [[150 + tail, 90], [160 + tail, 108], [150 + tail, 113], [141 + tail, 107]]);
  });
  // Pernas
  [-1, 1].forEach((side) =>
    p.part("#3a0a1c", (q) => {
      q.ball(hide, 84 + side * 21, 126, 15, 16, scales);
      q.ball(hide, 84 + side * 23, 142, 14, 6);
      [-9, 0, 9].forEach((d) => q.limb(bone, [[84 + side * 23 + d, 142, 3], [84 + side * 23 + d, 147, 1.6]]));
    }),
  );
  // Tronco e barriga em placas
  p.part("#3a0a1c", (q) => {
    q.ball(hide, 84, 106, 31, 32, scales);
    q.ball(belly, 83, 112, 19, 25, (_, py) => (py % 8 === 0 ? -0.3 : py % 8 === 1 ? 0.12 : 0));
  });
  // Braço livre
  p.part("#3a0a1c", (q) => {
    q.limb(hide, [[108, 90, 9], [122, 101, 7], [116, 113, 6]], scales);
    [-5, 0, 5].forEach((d) => q.limb(bone, [[115 + d, 117, 2.4], [113 + d, 123, 0.8]]));
  });
  // Chifres, crista e cabeça
  [-1, 1].forEach((side) => p.part("#3a0a1c", (q) => q.limb(["#8a5a34", ...bone], [[84 + side * 17, 34 + y, 6], [84 + side * 28, 21 + y, 4.5], [84 + side * 27, 5 + y, 0.8]], (_, py) => (py % 5 === 0 ? -0.25 : 0))));
  p.part("#3a0a1c", (q) => {
    [-10, 0, 10].forEach((d) => q.poly(web, [[84 + d - 5, 34 + y], [84 + d, 16 + Math.abs(d) * 0.5 + y], [84 + d + 5, 34 + y]]));
    [-1, 1].forEach((side) => q.poly(web, [[84 + side * 24, 42 + y], [84 + side * 40, 36 + y], [84 + side * 36, 50 + y], [84 + side * 38, 58 + y], [84 + side * 24, 58 + y]]));
    q.ball(hide, 84, 48 + y, 28, 22, scales, 2.3);
  });
  p.part("#3a0a1c", (q) => {
    q.ball(hide.slice(1), 84, 64 + y, 22, 13, undefined, 2.4);
    [-1, 1].forEach((side) => {
      q.ball(hide.slice(1), 84 + side * 8, 56 + y, 5, 4);
      q.rect("#2a0610", 84 + side * 8 - 1, 56 + y, 3, 3);
    });
    jaws(q, 84, 65 + y, 36, 13, frame % 36 > 22 ? "#ffb627" : "#b8323a");
  });
  eyes(p, 84, 47 + y, 13, ["#ff9a2e", "#ffd44a", "#fff6b0"], hurt, "#4a0d18");
  // Brasas saem da boca
  if (!hurt)
    for (let i = 0; i < 7; i++) {
      const t = (frame / 18 + i / 7) % 1;
      p.rect(["#fff2b0", "#ffb627", "#ff6a2c"][Math.floor(t * 3)], 70 + i * 5 + Math.sin(t * 7 + i) * 4, 66 - t * 44 + y, t < 0.5 ? 2 : 1, t < 0.5 ? 2 : 1);
    }
  // Martelo da forja, com metal em brasa
  p.part("#1d1830", (q) => {
    q.limb(["#3a2018", "#6b4030", "#9a6444"], [[38, 138 - y, 2.6], [38, 90 - y, 2.6]], (_, py) => (py % 6 < 2 ? -0.2 : 0));
    q.ball(steel, 38, 86 - y, 21, 11, (x, py) => (Math.abs(x - 38) === 12 ? -0.3 : hash(x, py) > 0.95 ? 0.2 : 0), 7);
    q.rect("#ffb627", 18, 80 - y, 3, 13);
    q.rect("#ff6a2c", 21, 80 - y, 2, 13);
    q.poly("#ffb627", [[38, 80 - y], [43, 86 - y], [38, 92 - y], [33, 86 - y]]);
  });
  p.part("#3a0a1c", (q) => {
    q.limb(hide, [[60, 92, 9], [46, 104, 7.5], [40, 114 - y, 7]], scales);
    [0, 5, 10].forEach((d) => q.ball(hide.slice(1), 36, 110 + d - y, 5, 2.8));
  });
  p.outline();
};

/** PHP: mamute ancestral. */
const elderMammoth: DrawBoss = (p, frame, hurt = false) => {
  const y = sway(frame);
  const fur: Ramp = ["#20224c", "#33376f", "#4b5196", "#6a72ba", "#8f98d8", "#c0c8f4"];
  const hide: Ramp = ["#33376f", "#4b5196", "#6a72ba", "#8a92d2", "#aeb6ec"];
  const strands = (x: number, py: number) => Math.sin(x * 1.1 + Math.sin(py * 0.16) * 2.2 + hash(x, py >> 3) * 1.6) * 0.13;

  // Pernas
  [[52, 0], [72, 1], [106, 0], [128, 1]].forEach(([x, back]) =>
    p.part("#15173a", (q) => {
      q.limb(back ? fur.slice(0, 4) : fur, [[x, 112, 12], [x, 136, 11]], strands);
      q.ball(hide.slice(back ? 0 : 1), x, 142, 12, 5, undefined, 3);
      [-8, 0, 8].forEach((d) => q.ball(bone, x + d, 145, 3, 2.4));
    }),
  );
  // Rabo e corpo
  p.part("#15173a", (q) => q.limb(fur, [[142, 70, 4], [154, 88 + y, 3], [153, 104 + y, 4.5]], strands));
  p.part("#15173a", (q) => {
    q.ball(fur, 98, 80, 49, 39, strands);
    // Saia de pelos longos
    for (let i = 0; i < 24; i++) {
      const x = 54 + i * 3.8;
      q.limb(fur.slice(0, 5), [[x, 104, 4], [x + Math.sin(angle(frame, 1) + i) * 1.5, 121 + (i % 4) * 2, 0.8]], strands);
    }
    // Neve antiga no dorso
    for (let x = 62; x < 136; x++) {
      const top = 80 - 39 * Math.sqrt(1 - ((x - 98) / 49) ** 2);
      for (let j = 0; j < 5 + hash(x >> 2, 3) * 7; j++) if (q.solid(x, Math.round(top + j))) q.dot(j < 3 ? "#ffffff" : "#d5e2ff", x, top + j);
    }
  });
  // Orelha do fundo, cabeça e topete
  p.part("#15173a", (q) => {
    q.ball(fur, 52, 64 + y, 33, 34, strands, 2.2);
    q.ball(hide.slice(1), 46, 68 + y, 22, 22);
  });
  p.part("#15173a", (q) => {
    for (let i = 0; i < 13; i++) {
      const x = 30 + i * 4;
      q.limb(fur.slice(1), [[x, 40 + y - Math.sin((i / 12) * 3.1) * 9, 4.5], [x - 6 + sway(frame, 1.5) + i * 0.4, 50 + (i % 3) * 3 + y - Math.sin((i / 12) * 3.1) * 7, 0.8]], strands);
    }
    q.limb(fur.slice(1), [[52, 34 + y, 8], [58, 18 + y, 5], [68, 13 + y, 1]], strands);
    q.limb(fur.slice(1), [[46, 34 + y, 7], [44, 17 + y, 4], [50, 9 + y, 1]], strands);
  });
  // Orelha da frente
  p.part("#15173a", (q) => {
    const ear = sway(frame, 2, 1);
    q.ball(fur, 87 + ear, 68 + y, 16, 24, strands, 2.3);
    q.ball(["#5a4a8c", "#8268ac", "#ac8cc8"], 86 + ear, 70 + y, 9, 16);
  });
  // Tromba enrolada na ponta
  p.part("#15173a", (q) => {
    const curl = sway(frame, 3, 2);
    q.limb(hide, [[40, 78 + y, 11], [32, 96 + y, 9.5], [29, 112 + y, 8], [22 + curl / 2, 125 + y, 6.5], [11 + curl, 127 + y, 5], [6 + curl, 118 + y, 4]], (_, py) => (py % 5 === 0 ? -0.2 : 0));
  });
  // Presas curvas
  ([[60, 1], [24, 0.8]] as const).forEach(([x, k]) =>
    p.part("#4a3a3a", (q) => q.limb(["#8c745c", ...bone], [[x, 88 + y, 5.5 * k], [x - 5 * k, 108 + y, 5 * k], [x - 21 * k, 118 + y, 4 * k], [x - 36 * k, 110 + y, 1]], (px) => (px % 9 === 0 ? -0.15 : 0))),
  );
  eyes(p, 44, 62 + y, 14, ["#ffae34", "#ffe08a", "#ffffff"], hurt, "#20224c");
  // Runa na testa
  p.poly("#ffe08a", [[44, 40 + y], [49, 46 + y], [44, 52 + y], [39, 46 + y]]);
  p.poly(frame % 18 > 8 ? "#ffffff" : "#c07eff", [[44, 43 + y], [46, 46 + y], [44, 49 + y], [42, 46 + y]]);
  p.outline();
};

/** Spring Boot: guardião da primavera, uma árvore desperta. */
const springTreant: DrawBoss = (p, frame, hurt = false) => {
  const y = sway(frame);
  const bark: Ramp = ["#2a150f", "#442417", "#643a22", "#875434", "#ad764a", "#d2a06a"];
  const leaf: Ramp = ["#0f3a2c", "#1b5834", "#2c7c38", "#4ca544", "#82cc52", "#c6ee7c"];
  const grooves = (x: number, py: number) => (Math.sin(x * 0.75 + Math.sin(py * 0.11 + x * 0.06) * 1.8) > 0.72 ? -0.26 : (hash(x, py >> 2) - 0.5) * 0.1);
  const foliage = (x: number, py: number) => (hash(x >> 1, py >> 1) - 0.5) * 0.34 + (Math.sin(x * 0.5) * Math.sin(py * 0.55) > 0.45 ? 0.12 : 0);

  // Raízes
  ([[60, -44, 0], [66, -26, 2], [78, -8, 4], [94, 12, 4], [104, 30, 2], [108, 46, 0]] as const).forEach(([x, reach, drop]) =>
    p.part("#1c0d0a", (q) => q.limb(bark, [[x, 128, 10], [x + reach * 0.5, 138 + drop, 6.5], [x + reach, 144 + drop, 1.6]], grooves)),
  );
  // Braços de galho com punhos de folhas
  [-1, 1].forEach((side) => {
    const lift = side * y * 2;
    p.part("#1c0d0a", (q) => {
      q.limb(bark, [[84 + side * 22, 92, 9], [84 + side * 44, 94 + lift, 7], [84 + side * 60, 76 + lift, 5.5]], grooves);
      q.limb(bark, [[84 + side * 42, 93 + lift, 4], [84 + side * 52, 106 + lift, 1]], grooves);
    });
    p.part("#0a2a22", (q) => {
      ([[60, 70, 13], [70, 63, 10], [54, 60, 10], [64, 57, 9]] as const).forEach(([dx, cy, r]) => q.ball(leaf, 84 + side * dx, cy + lift, r, r - 1, foliage));
    });
  });
  // Tronco
  p.part("#1c0d0a", (q) => {
    q.limb(bark, [[84, 66, 25], [84, 100, 27], [84, 121, 28]], grooves);
  });
  // Moitas ao pé do tronco
  p.part("#0a2a22", (q) => ([[52, 143, 9], [64, 146, 7], [110, 145, 8], [121, 147, 5]] as const).forEach(([x, cy, r]) => q.ball(leaf, x, cy, r, r * 0.6, foliage)));
  // Copa em camadas
  ([
    [[42, 52, 24], [126, 52, 24], [62, 58, 18], [106, 58, 18]],
    [[56, 32, 25], [112, 32, 25], [84, 44, 26]],
    [[84, 22, 27], [66, 22, 17], [102, 22, 17]],
  ] as const).forEach((row, depth) =>
    p.part("#0a2a22", (q) => row.forEach(([x, cy, r]) => q.ball(leaf, x + sway(frame + depth * 4, 1, 1), cy + y, r, r * 0.76, foliage))),
  );
  // Flores
  ([[36, 48], [58, 26], [76, 12], [98, 18], [122, 34], [132, 56], [88, 38], [50, 58], [112, 52], [70, 44], [104, 34]] as const).forEach(([x, cy], i) => {
    const petal = i % 2 ? "#ff9ecb" : "#fff2fa";
    ([[0, -3], [3, 0], [0, 3], [-3, 0]] as const).forEach(([dx, dy]) => p.disc(petal, x + dx, cy + dy + y, 1.6));
    p.rect(i % 2 ? "#d8588f" : "#e8b8d6", x - 1, cy + 4 + y, 3);
    p.rect("#ffd44a", x - 1, cy - 1 + y, 3, 3);
  });
  // Rosto entalhado
  p.part("#1c0d0a", (q) => {
    q.limb(bark.slice(1), [[84, 88, 5], [84, 98, 6.5]], grooves);
    [-1, 1].forEach((side) => q.limb(bark.slice(1), [[84 + side * 4, 82, 4], [84 + side * 23, 76, 5]], grooves));
  });
  eyes(p, 84, 90, 14, ["#5fd43a", "#b8ff6a", "#f6ffd0"], hurt, "#2a150f");
  jaws(p, 84, 108, 38, 14, "#5fae2c");
  // Pétalas ao vento
  for (let i = 0; i < 8; i++) {
    const t = (frame / LOOP + i / 8) % 1;
    p.rect(i % 2 ? "#ff9ecb" : "#ffffff", 20 + i * 18 + Math.sin(t * 9 + i) * 7, 58 + t * 88, 2, frame % 6 < 3 ? 2 : 1);
  }
  p.outline();
};

/** APIs REST: polvo dos endpoints, com um conector em cada tentáculo. */
const endpointKraken: DrawBoss = (p, frame, hurt = false) => {
  const y = sway(frame);
  const flesh: Ramp = ["#062c3c", "#0b4a56", "#12717a", "#1fa09c", "#4accb8", "#a6f2dc"];
  const metal: Ramp = ["#4a4668", "#7d7a9c", "#b9b6d0", "#f0eefa"];
  const lamps = ["#6ee07a", "#ffb627", "#5fe0ff", "#ff8ae0", "#ffe08a", "#ff6b6b"];
  const spots = (x: number, py: number) => (hash(x >> 2, py >> 2) > 0.86 ? -0.16 : 0);

  [-66, 66, -46, 46, -22, 22].forEach((reach, i) => {
    const side = Math.sign(reach);
    const wave = (k: number) => Math.sin(angle(frame, 2) + i * 1.3 + k) * 3.5 * k * 0.5;
    const drop = Math.abs(reach) > 60 ? 100 : Math.abs(reach) > 40 ? 126 : 134;
    const end = [84 + reach + wave(2), drop + y];
    const path = [[84 + reach * 0.25, 84 + y, 11], [84 + reach * 0.62 + wave(1), 104 + y, 8.5], [84 + reach * 0.95, (104 + drop) / 2 + 5 + y, 6.5], [end[0], end[1], 5]] as [number, number, number][];
    p.part("#041f2c", (q) => {
      q.limb(flesh, path, spots);
      // Ventosas
      for (let k = 0; k < 9; k++) {
        const s = 0.9 + k * 0.23;
        const n = Math.min(2, Math.floor(s));
        const [a, b] = [path[n], path[n + 1]];
        const t = s - n;
        const [x, cy] = [a[0] + (b[0] - a[0]) * t - side * 2, a[1] + (b[1] - a[1]) * t + 3];
        q.disc("#a6f2dc", x, cy, 1.6);
        q.dot("#12717a", x, cy);
      }
    });
    // Conector
    p.part("#1d1830", (q) => {
      q.ball(metal, end[0], end[1] + 8, 8, 6, undefined, 6);
      q.rect(lamps[i], end[0] - 6, end[1] + 6, 13, 3);
      q.rect("#ffffff", end[0] - 5 + ((frame >> 1) % 6) * 2, end[1] + 6, 2, 3);
      [-4, 3].forEach((d) => q.rect("#ffd76a", end[0] + d, end[1] + 14, 2, 5));
    });
  });
  // Cabeça
  p.part("#041f2c", (q) => {
    const puff = Math.sin(angle(frame, 2)) * 1.5;
    q.ball(flesh, 84, 50 + y, 42 + puff, 44 - puff, spots, 2.1);
    q.ball(flesh, 84, 80 + y, 31, 17, spots);
    ([[112, 24, 5], [120, 40, 4], [104, 14, 3], [54, 58, 3], [116, 54, 2.5]] as const).forEach(([x, cy, r]) => {
      q.disc("#0b4a56", x, cy + y, r, r - 0.6);
      q.disc("#12717a", x - 1, cy - 1 + y, r - 1.6, r - 2);
    });
    q.limb(["#a6f2dc", "#eafff8"], [[58, 30 + y, 2.6], [68, 18 + y, 2.6]]);
    q.disc("#eafff8", 54, 39 + y, 1.6);
  });
  eyes(p, 84, 56 + y, 17, ["#ffb627", "#fff3b0", "#ffffff"], hurt, "#062c3c");
  p.part("#041f2c", (q) => jaws(q, 84, 75 + y, 32, 12, "#c23a6a"));
  p.outline();
};

/** Node.js: golem do event loop, com um anel que nunca para. */
const loopGolem: DrawBoss = (p, frame, hurt = false) => {
  const y = sway(frame);
  const stone: Ramp = ["#141f20", "#24332f", "#3a4e46", "#566f62", "#7f9a87", "#b8cfb6"];
  const crystal: Ramp = ["#1f5a24", "#3a9130", "#6cc83a", "#b4f25a", "#f2ffc4"];
  const chips = (x: number, py: number) => (hash(x >> 2, py >> 2) - 0.5) * 0.2 + (hash(x, py) > 0.96 ? 0.18 : 0);
  const cracks = (q: Pixels, lines: readonly (readonly [number, number, number, number])[]) =>
    lines.forEach(([a, b, c, d]) => {
      q.line("#141f20", a, b, c, d);
      q.line("#6cc83a", a, b + 1, (a + c) / 2, (b + d) / 2 + 1);
    });
  const ring = (front: boolean) =>
    [true, false].forEach((shadow) => {
      for (let i = 0; i < 300; i++) {
        const t = (i / 300) * Math.PI * 2;
        if (Math.sin(t) > 0 !== front) continue;
        const on = (i + frame * 5) % 60;
        const [x, py] = [84 + Math.cos(t) * 77, 100 + Math.sin(t) * 19 - y];
        if (shadow) p.rect("#143c1a", x - 1, py - 1, 5, front ? 7 : 5);
        else p.rect(on < 8 ? "#f2ffc4" : on < 34 ? "#8fe04a" : "#3a7a2c", x, py, 3, front ? 4 : 3);
      }
    });

  ring(false);
  // Pernas
  [-1, 1].forEach((side) =>
    p.part("#0c1414", (q) => {
      q.ball(stone, 84 + side * 19, 128, 14, 15, chips, 4);
      q.ball(stone, 84 + side * 20, 142, 17, 7, chips, 5);
      cracks(q, [[84 + side * 14, 122, 84 + side * 20, 134]]);
    }),
  );
  // Tronco
  p.part("#0c1414", (q) => {
    q.ball(stone, 84, 92 + y, 38, 31, chips, 3.4);
    [-1, 1].forEach((side) => q.ball(stone.slice(1), 84 + side * 19, 78 + y, 17, 13, chips, 3));
    cracks(q, [[56, 88 + y, 66, 98 + y], [66, 98 + y, 62, 110 + y], [108, 82 + y, 114, 98 + y], [100, 112 + y, 110, 106 + y]]);
  });
  // Núcleo
  p.part("#0c1414", (q) => {
    const pulse = Math.sin(angle(frame, 3)) * 0.12;
    q.ball(stone.slice(0, 4), 84, 94 + y, 17, 17);
    q.ball(crystal, 84, 94 + y, 13, 13, () => pulse + 0.1);
    for (let i = 0; i < 3; i++) {
      const t = angle(frame, 2) + (i * Math.PI * 2) / 3;
      q.limb(["#1f5a24", "#3a9130"], [[84 + Math.cos(t) * 5, 94 + y + Math.sin(t) * 5, 1.4], [84 + Math.cos(t + 1.3) * 11, 94 + y + Math.sin(t + 1.3) * 11, 1]]);
    }
    q.disc("#ffffff", 84, 94 + y, 3.4);
  });
  // Braços e punhos
  [-1, 1].forEach((side) => {
    const x = 84 + side * 53;
    const lift = -y;
    p.part("#0c1414", (q) => {
      q.ball(stone, x, 100 + lift, 11, 16, chips, 4);
      q.line("#6cc83a", x - 4, 96 + lift, x + 4, 100 + lift);
    });
    p.part("#0c1414", (q) => {
      q.ball(stone, x + side * 2, 120 + lift, 17, 14, chips, 3.4);
      [-9, -1, 7].forEach((d) => q.line("#24332f", x + side * 2 + d, 121 + lift, x + side * 2 + d, 131 + lift, 2));
    });
    p.part("#0c1414", (q) => {
      [[-6, 14], [4, 18], [12, 10]].forEach(([d, h]) => q.poly(crystal, [[x + side * d - 4, 70 + lift], [x + side * (d + 2), 70 - h + lift], [x + side * d + 4, 70 + lift]]));
      q.ball(stone, x, 76 + lift, 18, 14, chips, 3);
      cracks(q, [[x - 8, 74 + lift, x + 3, 80 + lift]]);
    });
  });
  // Cristais e cabeça
  p.part("#0c2a14", (q) => {
    ([[62, 26, 13, -6], [106, 26, 13, 6], [74, 30, 20, -3], [96, 30, 19, 3], [85, 30, 27, 0]] as const).forEach(([x, base, h, tilt]) => {
      q.poly(crystal, [[x - 6, base + y], [x - 5 + tilt, base - h * 0.7 + y], [x + tilt * 1.4, base - h + y], [x + 5 + tilt, base - h * 0.6 + y], [x + 6, base + y]]);
      q.line("#f2ffc4", x - 3 + tilt * 0.8, base - h * 0.7 + y, x - 3, base - 2 + y);
      q.line("#3a9130", x + 2 + tilt, base - h * 0.7 + y, x + 2, base - 1 + y);
    });
  });
  p.part("#0c1414", (q) => {
    q.ball(stone, 84, 44 + y, 29, 22, chips, 4);
    q.ball(stone.slice(1), 84, 59 + y, 24, 9, chips, 4);
    cracks(q, [[62, 32 + y, 68, 40 + y], [104, 54 + y, 109, 46 + y]]);
  });
  eyes(p, 84, 43 + y, 13, ["#6cc83a", "#d8ff8a", "#ffffff"], hurt, "#141f20");
  jaws(p, 84, 56 + y, 30, 10, "#3a9130");
  ring(true);
  p.outline();
};

/** Python: serpente anciã, enrolada em três voltas. */
const elderSerpent: DrawBoss = (p, frame, hurt = false) => {
  const s = sway(frame, 4, 1);
  const scale: Ramp = ["#0d1f4a", "#173670", "#22539c", "#357cc4", "#62aae8", "#b4e0ff"];
  const gold: Ramp = ["#8a5a1c", "#c48a24", "#f0b93a", "#ffdf72", "#fff6c4"];
  const scales = (x: number, py: number) => ((x + ((py >> 2) & 1) * 4) % 8 < 1 || py % 4 === 0 ? -0.13 : 0);

  // Ponta da cauda
  p.part("#081434", (q) => {
    q.limb(scale, [[134, 136, 8], [152, 130, 5], [158 + s / 2, 112, 1.6]], scales);
    q.ball(gold, 158 + s / 2, 108, 3, 5);
  });
  // Voltas, da maior para a menor
  ([[84, 130, 66, 17], [86, 110, 54, 16], [82, 92, 40, 14]] as const).forEach(([x, y, rx, ry], index) =>
    p.part("#081434", (q) => {
      q.ball(scale, x, y, rx, ry, (px, py) => {
        const band = Math.sin((px + index * 11) * 0.2);
        return scales(px, py) + (band > 0.55 && py < y - 1 ? -0.2 : 0);
      }, 2.6);
      // Escamas douradas do ventre
      for (let i = -rx + 9; i < rx - 8; i += 7) {
        const drop = Math.sqrt(1 - (i / rx) ** 2) * ry;
        q.ball(gold, x + i, y + drop * 0.56, 3.4, Math.max(2, drop * 0.24), undefined, 3.5);
      }
    }),
  );
  // Capelo aberto e pescoço
  p.part("#081434", (q) => {
    q.poly(scale, [[72 + s, 18], [52 + s, 26], [42 + s, 44], [50 + s * 0.8, 62], [68 + s * 0.4, 80], [100 + s * 0.4, 80], [116 + s * 0.8, 62], [124 + s, 44], [114 + s, 26], [94 + s, 18]], scales);
    [-1, 1].forEach((side) => {
      const x = 83 + s + side * 29;
      q.ball(gold, x, 42, 7, 10);
      q.ball(["#0d1f4a", "#22539c"], x, 43, 4, 6);
      q.disc("#ff6b8b", x, 43, 2, 3);
    });
  });
  p.part("#081434", (q) => {
    q.limb(scale, [[83 + s, 36, 15], [82 + s * 0.6, 62, 14], [82, 90, 17]], scales);
    for (let y = 44; y < 92; y++) {
      const x = 83 + s * Math.max(0, 1 - (y - 36) / 54);
      for (let i = -9; i <= 9; i++) q.tone(gold, 0.72 - Math.abs(i + 2) * 0.035 - (y % 6 === 0 ? 0.42 : y % 6 === 1 ? -0.1 : 0), x + i, y);
    }
  });
  // Cabeça e coroa
  const x = 83 + s;
  p.part("#3c2208", (q) => {
    [-16, -8, 0, 8, 16].forEach((d) => {
      const top = Math.abs(d) === 16 ? 9 : Math.abs(d) === 8 ? 5 : 1;
      q.poly(gold, [[x + d - 5, 19], [x + d, top], [x + d + 5, 19]]);
      q.disc(d ? "#5fe0ff" : "#ff6b8b", x + d, top + 7, 1.6);
    });
    q.ball(gold, x, 18, 22, 4, undefined, 4);
  });
  p.part("#081434", (q) => {
    q.ball(scale, x, 34, 25, 17, scales, 2.4);
    q.ball(scale.slice(1), x, 45, 19, 9, scales, 2.4);
    q.dot("#081434", x - 4, 40);
    q.dot("#081434", x + 4, 40);
  });
  eyes(p, x, 32, 12, ["#ff9a2e", "#ffe98a", "#ffffff"], hurt, "#0d1f4a");
  jaws(p, x, 44, 28, 9, "#c23a5a");
  // Língua que entra e sai
  if (frame % 18 < 9) {
    const reach = [4, 8, 11, 12, 12, 12, 11, 8, 4][frame % 18];
    p.limb(["#c2274a", "#ff6b8b"], [[x, 51, 1.6], [x + sway(frame, 1, 8), 51 + reach, 1.2]]);
    if (reach > 7) [-1, 1].forEach((side) => p.line("#ff6b8b", x, 51 + reach, x + side * 4, 56 + reach, 2));
  }
  p.outline();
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
  "generative-ai": drawOracle,
};
export { BOSS };
