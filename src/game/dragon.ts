import { hash, type Pixels, type Ramp } from "./pixels";

export const DRAGON = { width: 44, height: 40 };
const hide: Ramp = ["#5a1020", "#8c1c28", "#c43428", "#ec5a36", "#ff9a5c"];
const belly: Ramp = ["#d98a4a", "#f5b868", "#ffe4a0"];
const web: Ramp = ["#8c2238", "#d0503c", "#f58a48", "#ffc070"];
const horn: Ramp = ["#b08a5c", "#f0dcb0", "#ffffff"];
const shell: Ramp = ["#a08058", "#d8bc88", "#f6e6bc", "#fffbe8"];
const edge = "#2c0814";

/** Faísca, filhote do dragão ferreiro, voando para a direita. */
export function drawDragon(p: Pixels, frame: number, pose: "fly" | "fire" | "sleep") {
  const turn = (frame / 36) * Math.PI * 2;
  const fire = pose === "fire";
  const y = Math.round(Math.sin(turn * 3) * 1.5);
  const asleep = pose === "sleep";
  const flap = asleep ? -7 + Math.sin(turn * 2) : Math.sin(turn * 6) * 8;
  const lean = fire ? 2 : 0;

  const wing = (x: number, tones: Ramp) =>
    p.part(edge, (q) => {
      q.poly(tones, [[x, 21 + y], [x - 8, 9 + y - flap], [x - 13, 12 + y - flap], [x - 11, 17 + y - flap * 0.5], [x - 7, 18 + y - flap * 0.3], [x - 5, 24 + y]]);
      q.line(hide[1], x, 21 + y, x - 8, 9 + y - flap);
    });
  wing(24, web.slice(0, 3));
  // Cauda com ponta de lança
  p.part(edge, (q) => {
    const tail = Math.sin(turn * 3 + 1) * 2;
    q.limb(hide, [[16, 28 + y, 4], [9, 32 + y, 2.6], [5, 27 + y + tail, 1.4]]);
    q.poly(web, [[5, 20 + y + tail], [8, 26 + y + tail], [2, 26 + y + tail]]);
  });
  // Corpo, barriga e patas
  p.part(edge, (q) => {
    q.ball(hide, 20 + lean, 26 + y, 8, 7.5);
    q.ball(belly, 23 + lean, 28 + y, 4.6, 5, (_, py) => (py % 3 === 0 ? -0.3 : 0));
    [16, 23].forEach((x, i) => q.ball(hide, x + lean, 34 + y + (i ? 0 : -1), 2.8, 2));
  });
  p.part(edge, (q) => q.limb(hide, [[24 + lean, 25 + y, 1.8], [28 + lean, 27 + y, 1.5]]));
  // Cabeça grande, de filhote
  p.part(edge, (q) => {
    [22, 28].forEach((x) => q.limb(horn, [[x + lean, 8 + y, 2], [x - 3 + lean, 2 + y, 0.7]]));
    q.poly(web, [[16 + lean, 11 + y], [11 + lean, 9 + y], [13 + lean, 14 + y], [11 + lean, 18 + y], [17 + lean, 17 + y]]);
  });
  p.part(edge, (q) => {
    q.ball(hide, 25 + lean, 14 + y, 9, 8, undefined, 2.3);
    q.ball(hide.slice(1), 33 + lean, 17 + y - (fire ? 1 : 0), 5.4, 3.8);
    if (fire) {
      q.ball(hide, 32 + lean, 22 + y, 4.4, 2);
      q.rect("#ffc53d", 30 + lean, 19 + y, 8, 2);
      q.rect("#fff2b0", 34 + lean, 19 + y, 4, 1);
    } else {
      q.line("#5a1020", 30 + lean, 19 + y, 36 + lean, 19 + y);
      q.rect("#ffffff", 34 + lean, 20 + y, 1, 1);
    }
    q.rect("#3a0814", 36 + lean, 15 + y);
    const blink = asleep || frame % 36 > 33;
    if (blink) q.rect("#3a0814", 25 + lean, 13 + y, 5, 1);
    else {
      q.rect("#ffffff", 25 + lean, 9 + y, 5, 7);
      q.rect("#241018", 27 + lean, 10 + y, 3, 5);
      q.rect("#ffffff", 27 + lean, 10 + y, 1, 2);
    }
    q.rect("#ff8a7a", 24 + lean, 17 + y, 3, 2);
  });
  wing(20, web);
  p.outline("#160b28");
  if (!asleep) return;
  const rise = Math.floor((frame % 18) / 3);
  p.rect("#ffffff", 37, 8 - rise, 5, 1);
  p.line("#ffffff", 41, 9 - rise, 37, 11 - rise);
  p.rect("#ffffff", 37, 12 - rise, 5, 1);
}

/** O ovo treme, racha e o filhote nasce. */
export function drawHatching(p: Pixels, frame: number) {
  const born = 24;
  if (frame >= born) drawDragon(p, frame - born, "fly");
  const age = frame - born;
  if (age < 0) {
    const shake = frame > 6 && frame % 8 < 4 ? (frame % 2 ? 2 : -2) : 0;
    const x = 22 + shake;
    p.part("#160b28", (q) => {
      q.ball(shell, x, 26, 9.5, 12);
      ([[-4, 30, 2], [4, 24, 2.4], [1, 33, 1.6], [-3, 20, 1.6]] as const).forEach(([dx, y, r]) => q.ball(hide.slice(1), x + dx, y, r));
      if (frame > 10) q.line("#3a0814", x - 8, 24, x - 3, 21);
      if (frame > 14) q.line("#3a0814", x - 3, 21, x + 1, 26);
      if (frame > 18) q.line("#3a0814", x + 1, 26, x + 9, 21);
      if (frame > 20) q.line("#ffe08a", x - 7, 25, x + 8, 23);
    });
  } else if (age < 3) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const [near, far] = [8 + age * 3, (i % 2 ? 13 : 18) + age];
      p.line(i % 2 ? "#ffc53d" : "#ffffff", 22 + Math.cos(a) * near, 24 + Math.sin(a) * near, 22 + Math.cos(a) * far, 24 + Math.sin(a) * far);
    }
  } else if (age < 14)
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      p.rect(i % 3 ? "#f6e6bc" : "#ffc53d", 22 + Math.cos(a) * age * (1 + hash(i, 2)), 26 + Math.sin(a) * age + age * age * 0.12, 3, 2);
    }
}
