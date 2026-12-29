/**
 * Gera as imagens fixas da jornada: mapa, brilho da água, cenários, personagens animados, itens, estrada e prévia de links.
 * Rode depois de mudar o mapa ou as cores: npm run art (Node 24 ou mais recente).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { BOSS, drawReactBoss } from "../src/game/react-boss.ts";
import { bossSprites } from "../src/game/bosses.ts";
import { drawItem, ITEM, itemIds } from "../src/game/items.ts";
import { BOSS_FRAMES, HERO_FRAMES } from "../src/game/sheets.ts";
import { drawHero, HERO } from "../src/game/hero.ts";
import { ARENA, CASTLE, DENSITY, LAST_STOP, places, routeTo, WORLD } from "../src/game/map.ts";
import { hash, INK, LOOP, Pixels, random } from "../src/game/pixels.ts";

/** Copia ampliando sem borrar. */
function stamp(to, from, x, y, scale) {
  for (let j = 0; j < from.height * scale; j++)
    for (let i = 0; i < from.width * scale; i++) {
      const [px, py] = [x + i, y + j];
      if (px < 0 || py < 0 || px >= to.width || py >= to.height) continue;
      const source = (Math.floor(j / scale) * from.width + Math.floor(i / scale)) * 4;
      if (from.data[source + 3]) to.data.set(from.data.subarray(source, source + 4), (py * to.width + px) * 4);
    }
}

/** PNG com paleta quando há até 256 cores, o que reduz bastante o arquivo. */
function png({ width, height, data }) {
  const words = new Uint32Array(data.buffer, data.byteOffset, width * height);
  const palette = new Map();
  for (const word of words) if (!palette.has(word) && palette.size <= 256) palette.set(word, palette.size);
  const indexed = palette.size <= 256;
  const stride = indexed ? width : width * 4;
  const rows = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++)
    if (indexed) for (let x = 0; x < width; x++) rows[y * (stride + 1) + 1 + x] = palette.get(words[y * width + x]);
    else rows.set(data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  const chunk = (type, body) => {
    const content = Buffer.concat([Buffer.from(type), body]);
    const [size, check] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(body.length);
    check.writeUInt32BE(crc32(content));
    return Buffer.concat([size, content, check]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header.set([8, indexed ? 3 : 6], 8);
  const colors = [...palette.keys()].map((word) => [word & 255, (word >> 8) & 255, (word >> 16) & 255, word >>> 24]);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    ...(indexed ? [chunk("PLTE", Buffer.from(colors.flatMap((c) => c.slice(0, 3)))), chunk("tRNS", Buffer.from(colors.map((c) => c[3])))] : []),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const blend = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
/** Rampa de seis tons a partir de [base, sombra, detalhe]; a sombra puxa para o roxo e a luz, para o amarelo. */
const ramp = ([base, shade, light]) => [blend(shade, "#1b0f3a", 0.55), blend(shade, "#1b0f3a", 0.25), shade, base, light, blend(light, "#fff6c4", 0.45)];
const leaves = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.42;
const stoneChips = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.26;

// Tons de cada terra: base, sombra, detalhe.
const lands = [
  ["#4a9e62", "#357c5a", "#86cf72"],
  ["#b87242", "#965a3a", "#e6ad5c"],
  ["#726a8e", "#5c5577", "#a098bc"],
  ["#9488c4", "#7b70a8", "#c6bcec"],
  ["#34867a", "#286a62", "#66c094"],
  ["#549cc4", "#3f7fa6", "#9edcea"],
  ["#6440aa", "#4e3189", "#a870ee"],
  ["#3c549e", "#2c3e7c", "#78b0ea"],
];
const water = ["#1c2766", "#25307a", "#2d3b92", "#3a4fb0", "#6a88e4"];
const wood = ["#2e1812", "#4a2a1e", "#6b4030", "#8f5c42"];
const rockTones = ["#2c2844", "#454064", "#68628a", "#8f88ae", "#bcb5d4"];

function shade(p, x, y, rx, ry = rx * 0.35) {
  p.disc("#160b2850", x + 2, y, rx, ry);
}
function tree(p, x, y, tone, size = 1) {
  const canopy = ramp(tone);
  shade(p, x, y, 13 * size);
  p.part(INK, (q) => {
    q.limb(wood, [[x, y - 1, 3 * size], [x, y - 12 * size, 2.4 * size]]);
    q.limb(wood, [[x - 3 * size, y, 1.4], [x, y - 4, 2]]);
    q.limb(wood, [[x + 4 * size, y, 1.4], [x, y - 4, 2]]);
  });
  p.part(INK, (q) => {
    q.ball(canopy.slice(0, 5), x + 4 * size, y - 17 * size, 9 * size, 8 * size, leaves);
    q.ball(canopy.slice(0, 5), x - 5 * size, y - 18 * size, 9 * size, 8 * size, leaves);
    q.ball(canopy, x, y - 23 * size, 10 * size, 9 * size, leaves);
  });
}
function pine(p, x, y, tone, size = 1) {
  const needles = ramp(tone);
  shade(p, x, y, 11 * size);
  p.part(INK, (q) => q.limb(wood, [[x, y - 1, 2.6 * size], [x, y - 10 * size, 2 * size]]));
  [[-4, 12, 14], [-12, 10, 14], [-20, 7, 13], [-27, 4.5, 11]].forEach(([base, half, h]) =>
    p.part(blend(needles[0], INK, 0.6), (q) => {
      for (let j = 0; j <= h * size; j++) {
        const w = Math.round((half * size * (j + 1)) / (h * size)) + (j % 4 === 3 ? 1 : 0);
        for (let i = -w; i <= w; i++) {
          // Pontas irregulares na barra de cada camada
          if (j > h * size - 3 && (i + 40) % 4 > 1 + (h * size - j)) continue;
          q.tone(needles, 0.62 - (i / (half * size)) * 0.32 - (j / (h * size)) * 0.22 + (hash(i >> 1, j) - 0.5) * 0.25, x + i, y + base * size - h * size + j);
        }
      }
    }),
  );
}
function rock(p, x, y, tone, size = 1) {
  shade(p, x, y, 12 * size);
  p.part(INK, (q) => {
    q.ball(rockTones, x + 5 * size, y - 3 * size, 6 * size, 4.5 * size, stoneChips, 2.6);
    q.ball(rockTones, x - 2 * size, y - 6 * size, 8.5 * size, 7 * size, stoneChips, 2.6);
    q.line(rockTones[0], x - 1, y - 9 * size, x + 2, y - 4 * size);
    if (tone && hash(x, y) > 0.5) q.ball(ramp(tone).slice(2), x - 4 * size, y - 11 * size, 4 * size, 1.6 * size);
  });
}
/** Cristais que brotam do chão. */
function crystals(p, x, y, tone, size = 1) {
  const glass = tone ? ramp(tone).slice(1) : ["#1a2a78", "#2c4cb8", "#4a80ea", "#7cb8ff", "#d8f4ff"];
  shade(p, x, y, 12 * size);
  [[-8, 15, -4], [8, 18, 4], [0, 32, 0]].forEach(([dx, h, lean]) => {
    const [bx, tip] = [x + dx * size, x + (dx + lean) * size];
    const [w, top] = [4.5 * size, y - h * size];
    p.part(INK, (q) => {
      q.poly(glass, [[bx - w, y], [tip - w, top + 7 * size], [tip, top], [tip + w, top + 7 * size], [bx + w, y]]);
      q.poly(glass.slice(0, 3), [[bx + 1, y], [tip + 1, top + 5 * size], [tip + w, top + 7 * size], [bx + w, y]]);
      q.line("#ffffff", tip - w * 0.5, top + 7 * size, bx - w * 0.5, y - 5);
    });
  });
}
function lamp(p, x, y) {
  p.disc("#ffe08a30", x, y - 15, 9);
  p.rect(INK, x - 1, y - 13, 3, 14);
  p.rect("#5a4a7c", x, y - 12, 1, 12);
  p.rect(INK, x - 3, y - 19, 7, 7);
  p.rect("#ffe08a", x - 2, y - 18, 5, 5);
  p.rect("#ffffff", x - 1, y - 17, 2, 2);
}
function glass(p, x, y, w = 6, h = 7, frame = "#5a3628") {
  p.rect(frame, x - 1, y - 1, w + 2, h + 2);
  p.rect("#ffc53d", x, y, w, h);
  p.rect("#ffe98a", x, y, w - 1, Math.ceil(h / 2));
  p.rect(frame, x + Math.floor(w / 2), y, 1, h);
  p.rect(blend(frame, "#ffffff", 0.4), x - 2, y + h + 1, w + 4);
}
/** Casa vista de frente, com telhas, base de pedra, porta e janelas acesas. */
function house(p, x, y, w, h, wall, roof, light) {
  shade(p, x + w / 2, y + 1, w * 0.62, 5);
  p.part(INK, (q) => {
    const walls = [blend(wall, "#3a1f4a", 0.55), blend(wall, "#3a1f4a", 0.28), wall, blend(wall, "#ffffff", 0.35)];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) q.tone(walls, 0.82 - (i / w) * 0.35 - (j < 5 ? 0.4 : 0) - (j % 5 === 4 ? 0.1 : 0) + (hash(i >> 2, j >> 1) - 0.5) * 0.08, x + i, y - h + j);
    for (let i = 0; i < w; i += 5) q.rect(rockTones[2 + ((i / 5) % 2)], x + i, y - 3, Math.min(4, w - i), 3);
    q.rect(blend(wall, "#3a1f4a", 0.6), x, y - h, 2, h);
    q.rect(blend(wall, "#3a1f4a", 0.7), x + w - 2, y - h, 2, h);
    // Porta
    const door = x + Math.floor(w / 2) - 4;
    q.rect("#2c1624", door - 1, y - 13, 10, 13);
    q.rect("#7a4530", door, y - 12, 8, 12);
    q.rect("#96593c", door + 1, y - 12, 2, 12);
    q.rect("#ffd76a", door + 6, y - 6);
    q.rect(rockTones[3], door - 2, y - 1, 12, 2);
    for (let i = 5; i < w - 9; i += 12) if (Math.abs(i + 3 - w / 2) > 8) glass(q, x + i, y - h + 7);
  });
  p.part(INK, (q) => {
    const tiles = [blend(roof, INK, 0.55), blend(roof, INK, 0.25), roof, blend(roof, light, 0.5), light];
    const rows = Math.max(12, Math.round(w * 0.42));
    for (let j = 0; j < rows; j++) {
      const inset = Math.round(j * 0.72);
      for (let i = inset - 6; i < w + 6 - inset; i++) {
        const seam = (i + (((j >> 2) & 1) * 3)) % 6 === 0;
        q.tone(tiles, 0.55 + (j / rows) * 0.3 - (i / w) * 0.22 - (j % 4 === 0 ? 0.3 : 0) - (seam ? 0.22 : 0) + (j % 4 === 3 ? 0.12 : 0), x + i, y - h - j + 2);
      }
    }
  });
}
const landmarks = [
  // Vila entre as árvores
  (p, x, y) => {
    house(p, x + 32, y + 5, 27, 17, "#e6cfae", "#2e8a5a", "#7fd482");
    house(p, x - 22, y, 38, 21, "#f0dcc0", "#3aa06a", "#a4ec98");
    p.part(INK, (q) => {
      q.rect("#8b4a5a", x + 6, y - 42, 6, 12);
      q.rect("#c47a80", x + 6, y - 42, 2, 12);
      q.rect("#5e2f42", x + 5, y - 44, 8, 2);
    });
    [[0, 0], [3, -7], [8, -13]].forEach(([dx, dy], i) => p.disc(i % 2 ? "#ffffff88" : "#ffffffb0", x + 9 + dx, y - 50 + dy, 3 + i));
    for (let i = 0; i < 6; i++) {
      p.rect(INK, x - 40 + i * 5, y - 2, 4, 8);
      p.rect("#c99a6c", x - 39 + i * 5, y - 1, 2, 6);
    }
    p.rect("#a5744f", x - 40, y + 1, 29, 1);
    lamp(p, x + 24, y + 6);
  },
  // Restaurante e moto de entregas
  (p, x, y) => {
    house(p, x - 30, y, 58, 23, "#e9c79a", "#c2452f", "#ff9a5c");
    p.part(INK, (q) => {
      for (let i = 0; i < 56; i++) for (let j = 0; j < 6; j++) if (j < 5 || i % 8 < 5) q.dot((i >> 2) % 2 ? "#ffffff" : j > 3 ? "#c2452f" : "#f0623a", x - 29 + i, y - 23 + j);
    });
    p.part(INK, (q) => {
      q.poly("#ffe08a", [[x - 2, y - 58], [x + 8, y - 58], [x + 3, y - 50], [x + 10, y - 50], [x - 3, y - 36], [x + 1, y - 46], [x - 6, y - 46]]);
    });
    p.part(INK, (q) => {
      const [mx, my] = [x + 50, y + 3];
      q.rect("#d43c2a", mx - 16, my - 17, 12, 11);
      q.rect("#ff8a6a", mx - 16, my - 17, 12, 2);
      q.rect("#ffffff", mx - 12, my - 13, 4, 4);
      q.poly("#ffb627", [[mx - 10, my - 6], [mx + 6, my - 6], [mx + 10, my - 13], [mx + 13, my - 12], [mx + 11, my - 2], [mx - 10, my - 2]]);
      q.rect("#3a2a4a", mx - 4, my - 9, 8, 3);
      q.line("#c9c2dd", mx + 9, my - 13, mx + 7, my - 18, 2);
      [mx - 8, mx + 11].forEach((wx) => {
        q.disc("#241a32", wx, my, 4.4);
        q.disc("#a9a2c4", wx, my, 1.8);
      });
    });
  },
  // Fábrica
  (p, x, y) => {
    [[14, 60, 0], [27, 48, 1]].forEach(([dx, h, i]) => {
      p.part(INK, (q) => {
        for (let j = 0; j < h; j++) for (let k = 0; k < 10; k++) q.tone(["#4a2438", "#7a3c4c", "#a5545c", "#cc7a74"], 0.85 - k * 0.07 - (j % 5 === 0 || (k + (j / 5) * 3) % 6 < 1 ? 0.28 : 0), x + dx + k, y - h + j);
        q.rect("#e6d0c8", x + dx - 1, y - h - 2, 12, 3);
        q.rect("#e0342a", x + dx, y - h + 7, 10, 3);
      });
      [[0, 4], [5, 5.5], [12, 7], [21, 8.5]].forEach(([d, r], n) => p.disc(["#d9d2ee", "#c9c2dd", "#b5aecbcc", "#a9a2c480"][n], x + dx + 5 + d, y - h - 7 - d * 0.6 - i * 2, r));
    });
    house(p, x - 28, y, 50, 24, "#a9a2c4", "#4a4470", "#8a82bc");
    p.part(INK, (q) => {
      for (let i = 0; i < 12; i++) q.poly(["#8f98b4", "#c2c8dc", "#eef0fa"], [[x - 12 + Math.cos((i / 12) * 6.283) * 6 - 1, y - 36 + Math.sin((i / 12) * 6.283) * 6 - 1], [x - 12 + Math.cos((i / 12) * 6.283) * 10 + 1, y - 36 + Math.sin((i / 12) * 6.283) * 10 - 1], [x - 12 + Math.cos((i / 12) * 6.283) * 10 - 1, y - 36 + Math.sin((i / 12) * 6.283) * 10 + 2]]);
      q.ball(["#6a7090", "#8f98b4", "#c2c8dc", "#eef0fa"], x - 12, y - 36, 8);
      q.disc("#2c2844", x - 12, y - 36, 3);
    });
    lamp(p, x - 38, y + 4);
  },
  // Tribunal
  (p, x, y) => {
    const marble = ["#5e5488", "#8d84b3", "#b9b0d8", "#ddd6f0", "#f6f2ff", "#ffffff"];
    shade(p, x, y + 5, 44, 7);
    p.part(INK, (q) => {
      for (let j = 0; j < 4; j++) for (let i = -36 - j * 3; i <= 36 + j * 3; i++) for (let k = 0; k < 2; k++) q.tone(marble, 0.92 - k * 0.35 - ((i + 40) / 80) * 0.25, x + i, y - 3 + j * 2 + k);
    });
    p.part(INK, (q) => {
      for (let j = 0; j < 28; j++) for (let i = -30; i <= 30; i++) q.tone(["#2c2250", "#43376e", "#5e5488"], 0.7 - j * 0.01, x + i, y - 32 + j);
      q.rect("#1b0f3a", x - 5, y - 20, 11, 16);
      q.rect("#ffc53d", x - 4, y - 19, 9, 15);
      q.rect("#ffe98a", x - 2, y - 16, 5, 12);
    });
    [-29, -18, -9, 9, 18, 29].forEach((dx) =>
      p.part("#3a2f60", (q) => {
        for (let j = 0; j < 28; j++) for (let i = -2; i <= 2; i++) q.tone(marble, 0.82 - i * 0.13 - ((i + 2) % 2 ? 0.14 : 0), x + dx + i, y - 32 + j);
        q.rect("#ffffff", x + dx - 3, y - 33, 7, 2);
        q.rect("#ddd6f0", x + dx - 3, y - 5, 7, 2);
      }),
    );
    p.part(INK, (q) => {
      q.rect("#ddd6f0", x - 36, y - 38, 73, 4);
      q.rect("#ffd76a", x - 36, y - 39, 73, 1);
      for (let j = 0; j < 18; j++) for (let i = -36 + j * 2; i <= 36 - j * 2; i++) q.tone(marble, j < 2 || Math.abs(i) > 33 - j * 2 ? 0.95 - ((i + 36) / 72) * 0.2 : 0.55 - ((i + 36) / 72) * 0.12, x + i, y - 40 - j);
      // Balança da justiça
      q.rect("#ffd76a", x, y - 53, 1, 10);
      q.rect("#ffd76a", x - 7, y - 51, 15);
      [-7, 7].forEach((d) => q.rect("#ffd76a", x + d - 2, y - 46, 5, 2));
      [-7, 7].forEach((d) => q.rect("#c48a24", x + d, y - 50, 1, 4));
    });
    lamp(p, x - 46, y + 8);
    lamp(p, x + 46, y + 8);
  },
  // Universidade com torre do relógio
  (p, x, y) => {
    house(p, x - 33, y, 66, 22, "#dfe7d2", "#2b5fb0", "#8ab8ff");
    p.part(INK, (q) => {
      const stone = ["#6a7a74", "#98a89a", "#c6d2bc", "#eef2e2", "#ffffff"];
      for (let j = 0; j < 40; j++) for (let i = -9; i <= 9; i++) q.tone(stone, 0.8 - (i + 9) * 0.025 - (j % 6 === 5 || (i + 9 + ((j / 6) | 0) * 4) % 8 === 0 ? 0.18 : 0), x + i, y - 60 + j);
      q.rect("#8fa294", x - 11, y - 62, 23, 3);
      glass(q, x - 2, y - 32, 5, 8, "#4a5a54");
      q.disc("#2b5fb0", x, y - 48, 8);
      q.disc("#fffbe8", x, y - 48, 6.6);
      for (let i = 0; i < 12; i++) q.dot("#5a6a8c", x + Math.sin((i / 12) * 6.283) * 5.4, y - 48 - Math.cos((i / 12) * 6.283) * 5.4);
      q.line(INK, x, y - 48, x, y - 52, 1);
      q.line("#d43c2a", x, y - 48, x + 3, y - 46, 1);
    });
    p.part(INK, (q) => {
      for (let j = 0; j < 20; j++) {
        const w = Math.round((13 * (20 - j)) / 20);
        for (let i = -w; i <= w; i++) q.tone(["#122c5e", "#1d4488", "#2b5fb0", "#5a90e4", "#a4ccff"], 0.75 - (i + 13) * 0.02 - (j % 4 === 0 ? 0.25 : 0), x + i, y - 63 - j);
      }
      q.rect("#ffd76a", x, y - 88, 1, 6);
      q.poly("#ff6b6b", [[x + 1, y - 88], [x + 9, y - 86], [x + 1, y - 83]]);
    });
    lamp(p, x - 42, y + 6);
  },
  // Farol
  (p, x, y) => {
    p.poly("#ffe98a22", [[x, y - 58], [x - 92, y - 84], [x - 92, y - 44]]);
    p.poly("#ffe98a22", [[x, y - 58], [x + 80, y - 82], [x + 80, y - 46]]);
    rock(p, x - 15, y + 3, null, 1.1);
    rock(p, x + 15, y + 4, null, 1);
    p.part(INK, (q) => {
      for (let j = 0; j < 52; j++) {
        const w = 7 + j * 0.09;
        for (let i = -Math.round(w); i <= w; i++) q.tone(Math.floor(j / 10) % 2 ? ["#7a1f3a", "#b83248", "#ec5a62", "#ff9a94"] : ["#8a80a8", "#c6bcd8", "#f4eef8", "#ffffff"], 0.82 - ((i + w) / (w * 2)) * 0.6, x + i, y - 50 + j);
      }
      q.rect("#2c1624", x - 3, y - 9, 7, 11);
      q.rect("#7a4530", x - 2, y - 8, 5, 10);
      glass(q, x - 1, y - 29, 4, 5, "#5a3650");
    });
    p.part(INK, (q) => {
      q.rect("#5a4a7c", x - 11, y - 53, 23, 3);
      q.rect("#8a78b0", x - 11, y - 53, 23);
      q.rect("#ffc53d", x - 6, y - 65, 13, 12);
      q.rect("#fff2b0", x - 4, y - 64, 7, 10);
      [-6, 0, 6].forEach((d) => q.rect("#5a4a7c", x + d, y - 65, 1, 12));
      for (let j = 0; j < 9; j++) q.rect(j % 3 ? "#d43c2a" : "#ff7a5a", x - 9 + j, y - 66 - j, 19 - j * 2);
    });
    p.disc("#ffe98a40", x, y - 59, 14);
  },
  // Cidade de neon
  (p, x, y) => {
    shade(p, x, y + 2, 40, 6);
    [[-8, 66, 20, 1], [16, 50, 19, 2], [-30, 42, 21, 0]].forEach(([dx, h, w, i]) =>
      p.part(INK, (q) => {
        const walls = [["#1f1248", "#33216a", "#4a3390", "#6e52c0"], ["#2a1a5c", "#40298a", "#5a3cb4", "#8464e4"], ["#1a1040", "#2c1c60", "#402c84", "#604ab0"]][i];
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) q.tone(walls, 0.75 - (k / w) * 0.6 - (j % 7 === 6 ? 0.12 : 0), x + dx + k, y - h + j);
        q.rect(["#ff8ae0", "#5fe0ff", "#ffb627"][i], x + dx, y - h, w, 2);
        for (let r = 6; r < h - 6; r += 7)
          for (let k = 2; k < w - 3; k += 5) {
            const lit = hash(r + i * 31, k);
            q.rect(lit > 0.72 ? "#ff8ae0" : lit > 0.3 ? "#5fe0ff" : "#170c38", x + dx + k, y - h + r, 3, 4);
            if (lit > 0.3) q.rect("#ffffff", x + dx + k, y - h + r, 1, 1);
          }
        if (i === 1) {
          q.rect("#c9c2dd", x + dx + 9, y - h - 14, 1, 14);
          q.rect("#ff6b8b", x + dx + 8, y - h - 16, 3, 3);
        }
        if (i === 2) {
          q.rect("#ff8ae0", x + dx + 3, y - h - 8, 14, 7);
          q.rect("#fff0fa", x + dx + 5, y - h - 6, 10, 1);
          q.rect("#fff0fa", x + dx + 5, y - h - 4, 6, 1);
        }
        if (i === 0) q.poly("#40298a", [[x + dx + 2, y - h], [x + dx + 10, y - h - 9], [x + dx + 18, y - h]]);
      }),
    );
  },
  // Santuário do Oráculo: um olho de cristal sobre o altar
  (p, x, y) => {
    p.disc("#5fe0ff22", x, y - 40, 26);
    crystals(p, x - 15, y + 5, null, 0.55);
    crystals(p, x + 15, y + 4, null, 0.6);
    p.part(INK, (q) => {
      q.ball(rockTones, x, y - 1, 16, 4, stoneChips, 4);
      q.ball(rockTones, x, y - 9, 8, 8, stoneChips, 5);
      q.ball(rockTones, x, y - 18, 12, 3, stoneChips, 4);
      q.rect("#ffd44a", x - 9, y - 18, 19);
      q.rect("#5fe0ff", x - 1, y - 12, 3, 6);
    });
    const glass = ["#1a2a78", "#2c4cb8", "#4a80ea", "#7cb8ff", "#d8f4ff"];
    p.part(INK, (q) => {
      q.poly(glass, [[x, y - 60], [x + 13, y - 48], [x + 11, y - 32], [x, y - 23], [x - 11, y - 32], [x - 13, y - 48]]);
      q.line("#ffffff", x - 1, y - 58, x - 11, y - 48);
      q.ball(["#c4cdf0", "#ffffff"], x, y - 41, 8, 6);
      q.disc("#8200da", x - 1, y - 41, 3.6);
      q.disc(INK, x - 1, y - 41, 1.6);
    });
    p.ring("#ffd44a", x, y - 41, 18, 5);
  },
];
/** O castelo fica logo acima da última parada. */
const KEEP = [CASTLE.at[0], CASTLE.at[1] - 8];
function castle(p, x, y) {
  const stone = ["#4a3480", "#7658b4", "#a184d8", "#c6aef0", "#e6d8ff", "#ffffff"];
  const brick = (q, bx, by, w, h) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) q.tone(stone, 0.78 - (i / w) * 0.4 - (j % 6 === 5 || (i + ((j / 6) | 0) * 5) % 10 === 9 ? 0.17 : 0), bx + i, by + j);
  };
  const tower = (tx, h, w) => {
    const mid = tx + w / 2;
    p.part(INK, (q) => {
      brick(q, tx, y - h, w, h);
      for (let i = -2; i < w + 2; i += 5) q.rect(stone[4], tx + i, y - h - 4, 3, 4);
      q.rect(stone[3], tx - 2, y - h - 1, w + 4, 3);
      q.poly("#2c1450", [[mid - 3, y - h + 20], [mid - 3, y - h + 11], [mid, y - h + 7], [mid + 3, y - h + 11], [mid + 3, y - h + 20]]);
      q.poly("#ffd44a", [[mid - 2, y - h + 19], [mid - 2, y - h + 11], [mid, y - h + 9], [mid + 2, y - h + 11], [mid + 2, y - h + 19]]);
    });
    p.part(INK, (q) => {
      const rows = Math.round(w * 1.25);
      for (let j = 0; j < rows; j++) {
        const half = ((w / 2 + 4) * (rows - j)) / rows;
        for (let i = -Math.round(half); i <= half; i++) q.tone(["#3a0a6e", "#5e10a8", "#8200da", "#a63cf4", "#d49aff"], 0.72 - (i / (w / 2 + 4)) * 0.3 - (j % 4 === 0 ? 0.22 : 0), mid + i, y - h - 4 - j);
      }
      q.rect("#e6d8ff", mid, y - h - rows - 11, 1, 9);
      q.poly("#ffd44a", [[mid + 1, y - h - rows - 11], [mid + 11, y - h - rows - 8], [mid + 1, y - h - rows - 5]]);
    });
  };
  shade(p, x, y + 2, 60, 7);
  tower(x - 11, 74, 22);
  p.part(INK, (q) => {
    brick(q, x - 36, y - 34, 73, 34);
    for (let i = 0; i < 73; i += 9) q.rect(stone[4], x - 36 + i, y - 39, 5, 5);
    q.rect(stone[4], x - 36, y - 35, 73, 2);
    [[-26, 0], [20, 1]].forEach(([dx]) => {
      q.rect("#d8437a", x + dx, y - 30, 7, 15);
      q.poly("#d8437a", [[x + dx, y - 15], [x + dx + 6, y - 15], [x + dx + 3, y - 11]]);
      q.rect("#ffd44a", x + dx + 2, y - 26, 3, 3);
    });
  });
  tower(x - 52, 52, 19);
  tower(x + 33, 52, 19);
  p.part(INK, (q) => {
    q.ball(["#5e10a8", "#8200da"], x, y - 15, 11, 11);
    q.rect("#8200da", x - 11, y - 15, 23, 15);
    q.ball(["#ffb627", "#ffd44a"], x, y - 14, 8, 9);
    q.rect("#ffb627", x - 8, y - 14, 17, 14);
    q.rect("#ffe98a", x - 5, y - 12, 11, 12);
    q.rect("#fffbe0", x - 2, y - 9, 5, 9);
  });
}

const segmentDistance = (px, py, [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
};
/** Pinta o mundo inteiro uma vez. `phase` alterna o brilho da água. */
function drawWorld(p, phase) {
  const { width, height } = WORLD;
  const next = random(23);
  const noise = Array.from({ length: 32 * 20 }, next);
  const smooth = (x, y) => {
    const [gx, gy] = [Math.max(0, x / 14), Math.max(0, y / 14)];
    const [ix, iy] = [Math.floor(gx), Math.floor(gy)];
    const ease = (t) => t * t * (3 - 2 * t);
    const [fx, fy] = [ease(gx - ix), ease(gy - iy)];
    const n = (a, b) => noise[(b % 20) * 32 + (a % 32)];
    return (n(ix, iy) * (1 - fx) + n(ix + 1, iy) * fx) * (1 - fy) + (n(ix, iy + 1) * (1 - fx) + n(ix + 1, iy + 1) * fx) * fy;
  };
  const roads = [...places.map((_, i) => routeTo(i)), routeTo(LAST_STOP)];
  const segments = roads.flatMap((road) => road.slice(1).map((to, i) => [road[i], to]));
  const roadAt = (x, y) => Math.min(...segments.map(([a, b]) => segmentDistance(x, y, a, b)));
  const shore = (x, y) => Math.min(x, y, width - 0.5 - x, height - 0.5 - y) - 5 - smooth(x, y) * 10 - smooth(x * 3, y * 3) * 3;
  const landAt = (x, y) => {
    const wobble = (smooth(x + 90, y + 40) - 0.5) * 34 + (hash(x * 2, y * 2) - 0.5) * 3;
    let [min, best] = [Infinity, 0];
    places.forEach(({ at }, i) => {
      const d = Math.hypot(x - at[0] + wobble, (y - at[1]) * 1.25 + wobble);
      if (d < min) [min, best] = [d, i];
    });
    return best;
  };
  const ramps = lands.map(ramp);
  const sand = ["#a87c5c", "#d0a274", "#ecc992", "#fae4b4"];
  const dirt = ["#8a5f50", "#b88a68", "#d8b088", "#ecca9e", "#f8e2bc"];

  for (let j = 0; j < p.height; j++)
    for (let i = 0; i < p.width; i++) {
      const [x, y] = [i / DENSITY, j / DENSITY];
      const coast = shore(x, y);
      if (coast < 0) {
        const foam = coast > -1.2 || (coast > -3.6 - phase * 0.8 && coast < -2.8 - phase * 0.8 && hash(i >> 2, j >> 1) > 0.3);
        const crest = (i + j * 5 + phase * 9 + Math.floor(smooth(x * 2, y * 2) * 20)) % 46 < 9 && (j + Math.floor(i / 23)) % 11 === 0;
        if (foam) p.dot("#b8d0ff", i, j);
        else if (crest) p.dot(water[4], i, j);
        else p.tone(water.slice(0, 4), 0.95 + coast * 0.075 + (smooth(x * 2, y * 2) - 0.5) * 0.3, i, j, 1);
        continue;
      }
      const road = roadAt(x, y);
      const edge = road + (hash(i >> 1, j >> 1) - 0.5) * 0.9;
      if (edge < 4) {
        // Estrada batida, com marcas de roda e pedrinhas
        const track = Math.abs(road - 1.8) < 0.5 ? -0.16 : 0;
        const pebble = hash(i, j) > 0.975 ? 0.35 : hash(i, j) < 0.03 ? -0.4 : 0;
        p.tone(dirt, 0.72 - Math.max(0, road - 2.6) * 0.18 + track + pebble + (smooth(x * 4, y * 4) - 0.5) * 0.2, i, j, 0.8);
      } else if (edge < 5.1) p.dot(hash(i, j) > 0.5 ? "#6b4a52" : "#5a3c4c", i, j);
      else if (coast < 3.2) p.tone(sand, 0.5 + coast * 0.12 + (hash(i, j) - 0.5) * 0.35, i, j);
      else {
        const land = landAt(x, y);
        const relief = smooth(x * 2.2, y * 2.2) - smooth(x * 2.2 + 3, y * 2.2 + 4);
        p.tone(ramps[land], 0.5 + relief * 0.55 + (hash(i, j) - 0.5) * 0.12, i, j, 0.9);
      }
    }
  // Vegetação rasteira de cada terra
  for (let n = 0; n < 1500; n++) {
    const [i, j] = [Math.floor(next() * p.width), Math.floor(next() * p.height)];
    const [x, y] = [i / DENSITY, j / DENSITY];
    if (shore(x, y) < 5 || roadAt(x, y) < 6.5) continue;
    const land = landAt(x, y);
    const tones = ramps[land];
    const pick = next();
    if (land === 2 || land === 6 || pick > 0.9) {
      p.rect(tones[1], i, j + 1, 3);
      p.rect(tones[4], i, j, 2);
    } else if (pick > 0.78) {
      const petal = ["#ffffff", "#ffe08a", "#ff9ecb", "#e6c8ff"][n % 4];
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => p.dot(petal, i + dx, j + dy));
      p.dot("#ffb627", i, j);
    } else {
      p.line(tones[4], i, j, i - 1, j - 3);
      p.line(tones[5], i + 1, j, i + 1, j - 4);
      p.line(tones[4], i + 2, j, i + 4, j - 3);
      p.rect(tones[1], i, j + 1, 4);
    }
  }
  // Prédios ficam atrás (acima) do ponto onde o protagonista para.
  const sites = places.map(({ at, site = [0, -13] }) => [at[0] + site[0], at[1] + site[1]]);
  const free = (x, y) =>
    shore(x, y) > 6 &&
    roadAt(x, y) > 11 &&
    roadAt(x, y - 12) > 7 &&
    sites.every(([sx, sy]) => Math.abs(x - sx) > 38 || y < sy - 44 || y > sy + 34) &&
    Math.hypot(x - KEEP[0], y - KEEP[1] + 16) > 46;
  const spots = [];
  for (let i = 0; i < 2600 && spots.length < 130; i++) {
    const spot = [Math.floor(next() * width), Math.floor(next() * height)];
    if (free(...spot) && spots.every(([x, y]) => Math.hypot(x - spot[0], (y - spot[1]) * 1.4) > 11)) spots.push(spot);
  }
  const items = spots.map(([x, y]) => {
    const land = landAt(x, y);
    const pick = next();
    const size = 0.85 + next() * 0.35;
    const draw = land === 7 && pick > 0.35 ? crystals : pick > 0.86 || (land === 2 && pick > 0.4) ? rock : [2, 4, 6, 7].includes(land) ? pine : tree;
    return { y, paint: () => draw(p, x * DENSITY, y * DENSITY, lands[land], size) };
  });
  sites.forEach(([x, y], i) => items.push({ y, paint: () => landmarks[i](p, x * DENSITY, y * DENSITY) }));
  items.push({ y: KEEP[1], paint: () => castle(p, KEEP[0] * DENSITY, KEEP[1] * DENSITY) });
  items.sort((a, b) => a.y - b.y).forEach((item) => item.paint());
}

/** Cenários de batalha: céu, montanhas e chão de cada terra. */
const arenas = [
  { sky: ["#1b0f3a", "#2a1552", "#45206f", "#6b2f86", "#a1467f", "#dd7a72", "#ffb888"], hills: ["#5c2f7e", "#3c1d62"], floor: ["#4a9e62", "#357c5a", "#86cf72"], prop: "pine", wood: ["#2c6a58", "#1f4c48", "#58ac7c"] },
  { sky: ["#2a1240", "#4d1c4f", "#80305a", "#b84a55", "#e87a4f", "#ffb060", "#ffe09a"], hills: ["#8a3a4c", "#542540"], floor: ["#b87242", "#8f5436", "#e6ad5c"], prop: "tree", wood: ["#c4703c", "#8a4a30", "#f0b058"] },
  { sky: ["#12142e", "#1e2244", "#33365f", "#524f7c", "#7d7498", "#aaa0b8", "#d4c8d0"], hills: ["#4a4870", "#2e2c4e"], floor: ["#726a8e", "#575072", "#a098bc"], prop: "rock", wood: null },
  { sky: ["#1a1a48", "#2f2f70", "#50509a", "#7d78c0", "#b0a4dc", "#e6d4f0", "#fff0f4"], hills: ["#7a72b4", "#524c8c"], floor: ["#9488c4", "#766ba4", "#c6bcec"], prop: "column", wood: null },
  { sky: ["#071f30", "#0e3646", "#1a5458", "#2f7a68", "#62a878", "#b6d890", "#f0f4b8"], hills: ["#246258", "#143f42"], floor: ["#34867a", "#27685e", "#66c094"], prop: "pine", wood: ["#28705f", "#1a4d48", "#58b088"] },
  { sky: ["#0c1c4a", "#163470", "#28589a", "#4588bd", "#78b8d6", "#c4ecec", "#fdf8dc"], hills: ["#3a70a4", "#234d80"], floor: ["#d8b080", "#b88c64", "#f6dca4"], prop: "tree", wood: ["#4a9ac0", "#357ba4", "#9edcea"] },
  { sky: ["#08061c", "#150b38", "#2a1160", "#4c1a8c", "#8a2ab0", "#e048b0", "#ff9ad0"], hills: ["#3a1c74", "#1d0e44"], floor: ["#6440aa", "#40277a", "#a870ee"], prop: "neon", wood: null },
  { sky: ["#04081e", "#0a1438", "#122458", "#1e4080", "#3a70b4", "#7ab4e4", "#d8f0ff"], hills: ["#2c4488", "#16245a"], floor: ["#3c549e", "#26366e", "#78b0ea"], prop: "crystal", wood: null },
];
const HORIZON = 256;
function column(p, x, y, broken) {
  const marble = ["#5e5488", "#8d84b3", "#b9b0d8", "#ddd6f0", "#ffffff"];
  const h = broken ? 26 : 64;
  shade(p, x, y, 14, 4);
  p.part(INK, (q) => {
    for (let j = 0; j < h; j++) for (let i = -7; i <= 7; i++) if (!broken || j > 5 || (i + 9) % 5 < j) q.tone(marble, 0.82 - (i + 7) * 0.045 - ((i + 7) % 4 === 3 ? 0.2 : 0), x + i, y - h + j);
    q.rect("#b9b0d8", x - 10, y - 5, 21, 5);
    q.rect("#ffffff", x - 10, y - 5, 21);
    if (broken) return;
    q.rect("#ddd6f0", x - 10, y - h - 4, 21, 6);
    q.rect("#ffd76a", x - 10, y - h - 1, 21, 2);
    q.ball(marble, x - 9, y - h + 4, 3);
    q.ball(marble, x + 9, y - h + 4, 3);
  });
}
function skyscraper(p, x, y, seed) {
  const [w, h] = [22 + Math.floor(hash(seed, 1) * 18), 56 + Math.floor(hash(seed, 2) * 92)];
  p.part(INK, (q) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) q.tone(["#170c38", "#241452", "#362072", "#503498"], 0.72 - (i / w) * 0.6 - (j / h) * 0.12, x + i, y - h + j);
    const trim = ["#5fe0ff", "#ff8ae0", "#ffb627"][seed % 3];
    q.rect(trim, x, y - h, w, 2);
    if (seed % 2) q.rect(trim, x + w - 3, y - h, 1, h);
    if (seed % 3 === 0) {
      q.rect("#8a78b0", x + w / 2, y - h - 18, 1, 18);
      q.rect("#ff6b8b", x + w / 2 - 1, y - h - 20, 3, 3);
    }
    for (let r = 7; r < h - 6; r += 8)
      for (let k = 3; k < w - 5; k += 6) {
        const lit = hash(r + seed * 17, k);
        q.rect(lit > 0.8 ? "#ff8ae0" : lit > 0.45 ? "#5fe0ff" : lit > 0.4 ? "#ffe08a" : "#120830", x + k, y - h + r, 3, 4);
      }
  });
}
function drawArena(p, index) {
  const { sky, hills, floor, wood: tone, prop } = arenas[index];
  const next = random(7 + index);
  const { width, height } = ARENA;
  const wave = (x, seed, size) => {
    const i = Math.floor(x / size);
    const f = x / size - i;
    const k = f * f * (3 - 2 * f);
    return hash(i, seed) * (1 - k) + hash(i + 1, seed) * k;
  };
  for (let y = 0; y < HORIZON; y++) for (let x = 0; x < width; x++) p.tone(sky, Math.max(0, (y - 24) / (HORIZON - 24)) ** 1.15, x, y, 1);
  for (let i = 0; i < 150; i++) {
    const [x, y] = [Math.floor(next() * width), Math.floor(next() * 130)];
    const bright = next();
    p.dot(bright > 0.6 ? "#ffffff" : "#c9a8ff", x, y);
    if (bright > 0.93) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => p.dot("#c9a8ff", x + dx, y + dy));
  }
  // Lua com crateras
  p.disc("#ffe9c918", 500, 88, 46);
  p.disc("#ffe9c922", 500, 88, 37);
  p.ball(["#c49a94", "#e6c4ac", "#ffe9c9", "#fffaf0"], 500, 88, 27, 27, (x, y) => (Math.hypot(x - 508, y - 80) < 6 || Math.hypot(x - 491, y - 96) < 5 || Math.hypot(x - 512, y - 98) < 3 ? -0.2 : 0));
  // Nuvens em camadas
  for (let i = 0; i < 9; i++) {
    const [cx, cy, size] = [next() * width, 96 + next() * 90, 0.6 + next() * 0.9];
    const level = Math.min(sky.length - 1, Math.round((cy / HORIZON) * (sky.length - 1)) + 1);
    [[-34, 2, 18, 4], [-14, -3, 22, 7], [10, -1, 24, 6], [34, 2, 16, 4]].forEach(([dx, dy, rx, ry]) => {
      p.disc(blend(sky[level], sky[Math.max(0, level - 2)], 0.35), cx + dx * size, cy + dy * size + 2, rx * size, ry * size);
      p.disc(blend(sky[level], "#ffffff", 0.18), cx + dx * size, cy + dy * size, rx * size * 0.92, ry * size * 0.7);
    });
  }
  // Duas cordilheiras com um lado iluminado
  [[hills[0], 92, 118, 1], [hills[1], 52, 76, 2]].forEach(([color, amp, size, layer]) => {
    const tones = [blend(color, INK, 0.45), blend(color, INK, 0.2), color, blend(color, sky[5], 0.28), blend(color, sky[6], 0.5)];
    const top = (x) => {
      const u = ((x + layer * 47) % size) / size;
      const peak = 1 - Math.abs(u - 0.5) * 2;
      const own = 0.55 + hash(Math.floor((x + layer * 47) / size), index + layer * 9) * 0.45;
      return HORIZON - 14 - amp * own * peak - wave(x, 5 + layer, 9) * 7 - wave(x, 8 + layer, 3) * 3;
    };
    for (let x = 0; x < width; x++) {
      const crest = top(x);
      for (let y = Math.round(crest); y < HORIZON; y++) {
        const depth = y - crest;
        const lit = ((x + layer * 47 + Math.sin(y * 0.21) * 7 + (wave(y, 3, 6) - 0.5) * 12) % size) / size < 0.5;
        const cap = layer === 1 && depth < amp * 0.2 + wave(x, 4, 4) * 9 && crest < HORIZON - amp * 0.72;
        p.tone(tones, (cap ? 0.98 : lit ? 0.66 : 0.3) - (depth / amp) * 0.14 + (hash(x >> 1, y >> 1) - 0.5) * 0.16, x, y, 0.8);
      }
    }
  });
  // Chão: placas de luz que se alargam na direção de quem vê
  const ground = ramp(floor);
  for (let y = HORIZON; y < height; y++)
    for (let x = 0; x < width; x++) {
      const near = (y - HORIZON) / (height - HORIZON);
      // Ruído em perspectiva: as manchas crescem perto de quem vê
      const row = 9 * Math.log(1 + near * 5);
      const blur = row % 1;
      const across = (x - width / 2) / (0.45 + near) + 4000;
      const patch = wave(across, Math.floor(row), 46) * (1 - blur) + wave(across, Math.floor(row) + 1, 46) * blur;
      const path = Math.abs(near - 0.52) < 0.3 ? 0.1 : 0;
      p.tone(ground, 0.42 + (patch - 0.5) * 0.42 + path - (y < HORIZON + 5 ? 0.25 : 0) + (hash(x, y) - 0.5) * 0.14, x, y, 0.9);
    }
  for (let i = 0; i < 260; i++) {
    const y = HORIZON + 8 + Math.floor(next() ** 0.8 * (height - HORIZON - 12));
    const x = Math.floor(next() * width);
    const size = 1 + ((y - HORIZON) / (height - HORIZON)) * 1.4;
    if ([0, 4].includes(index) || (index === 5 && i % 5 === 0) || (index === 1 && i % 3 === 0)) {
      p.rect(ground[1], x - 1, y + 1, Math.round(5 * size));
      [[-3, 3], [-1, 5], [2, 4], [4, 2]].forEach(([dx, h], n) => p.line(ground[n % 2 ? 5 : 4], x + n * size, y, x + n * size + dx * 0.4, y - h * size));
    } else {
      p.ball(ground.slice(1), x, y, 2.4 * size, 1.4 * size);
      p.rect(ground[0], x - 2 * size, y + 1.4 * size, Math.round(5 * size));
    }
  }
  for (let i = 0; i < 26; i++) {
    const [x, y] = [Math.floor(i * 39 + next() * 26), HORIZON + 4 + Math.floor(next() * 9)];
    const size = 1.15 + next() * 0.6;
    if (prop === "pine") pine(p, x, y, tone, size);
    else if (prop === "tree") tree(p, x, y, tone, size);
    else if (prop === "rock") rock(p, x, y, null, size);
    else if (prop === "crystal") crystals(p, x, y, i % 3 ? null : lands[6], size * 1.3);
    else if (prop === "column") i % 2 && column(p, x, y, i % 5 === 1);
    else skyscraper(p, x, y - 4, i);
  }
}

const out = new URL("../public/journey/", import.meta.url);
mkdirSync(out, { recursive: true });
const save = (name, image, folder = out) => writeFileSync(new URL(name, folder), png(image));

const [map, shimmer] = [0, 1].map((phase) => {
  const image = new Pixels(WORLD.width * DENSITY, WORLD.height * DENSITY);
  drawWorld(image, phase);
  return image;
});
save("map.png", map);
// Só o que muda entre os dois quadros: o brilho da água.
for (let i = 0; i < map.data.length; i += 4) if ([0, 1, 2].every((n) => map.data[i + n] === shimmer.data[i + n])) shimmer.data.fill(0, i, i + 4);
save("sea.png", shimmer);

places.forEach(({ id }, index) => {
  const image = new Pixels(ARENA.width, ARENA.height);
  drawArena(image, index);
  save(`arena-${id}.png`, image);
});

/** Quadros lado a lado numa imagem só. */
function sheet({ width, height }, frames, draw) {
  const image = new Pixels(width * frames, height);
  for (let i = 0; i < frames; i++) {
    const frame = new Pixels(width, height);
    draw(frame, i);
    stamp(image, frame, i * width, 0, 1);
  }
  return image;
}
for (const [skill, draw] of Object.entries(bossSprites)) save(`boss-${skill}.png`, sheet(BOSS, BOSS_FRAMES, (p, i) => draw(p, (i * LOOP) / BOSS_FRAMES)));
save("hero.png", sheet(HERO, HERO_FRAMES, (p, i) => drawHero(p, i * 3, "idle")));
save("items.png", sheet({ width: ITEM, height: ITEM }, itemIds.length, (p, i) => drawItem(itemIds[i])(p, 0)));

// Estrada de terra que se repete sem emenda, em pé (linha do tempo) e deitada (partes de um projeto).
const dirt = ramp(["#d8b080", "#b88c64", "#f6dca4"]);
const ROAD = { width: 22, length: 64 };
for (const flat of [false, true]) {
  const { width, length } = ROAD;
  const road = flat ? new Pixels(length, width) : new Pixels(width, length);
  for (let along = 0; along < length; along++)
    for (let across = 0; across < width; across++) {
      const wave = Math.round(Math.sin((along / length) * Math.PI * 4) * 0.8 + hash(along >> 1, across > width / 2 ? 9 : 4));
      const edge = Math.min(across, width - 1 - across) - wave;
      if (edge < 0) continue;
      const [x, y] = flat ? [along, across] : [across, along];
      if (edge === 0) road.dot(INK, x, y);
      else road.tone(dirt, (edge < 3 ? 0.34 : 0.62) + (hash(along >> 1, across >> 1) - 0.5) * 0.3, x, y);
    }
  save(flat ? "road-flat.png" : "road.png", road);
}

// Fundo da prévia de links (1200 x 630); o nome é escrito por opengraph-image.tsx.
const card = new Pixels(1200, 630);
stamp(card, map, -168, -96, 2);
const hero = new Pixels(HERO.width, HERO.height);
drawHero(hero, 0, "idle");
stamp(card, hero, 70, 290, 5);
const boss = new Pixels(BOSS.width, BOSS.height);
drawReactBoss(boss, 5);
stamp(card, boss, 676, 176, 3);
save("og.png", card, new URL("../src/assets/", import.meta.url));
