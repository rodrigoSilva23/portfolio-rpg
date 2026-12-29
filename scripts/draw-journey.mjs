/**
 * Gera as imagens fixas da jornada: mapa, brilho da água, cenários de batalha e prévia de links.
 * Rode depois de mudar o mapa ou as cores: npm run art (Node 24 ou mais recente).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { BOSS, drawReactBoss } from "../src/game/react-boss.ts";
import { drawHero, HERO } from "../src/game/hero.ts";
import { ARENA, CASTLE, LAST_STOP, places, routeTo, WORLD } from "../src/game/map.ts";
import { disc, random, rect } from "../src/game/pixels.ts";

/** O castelo fica logo acima da última parada. */
const KEEP = [CASTLE.at[0], CASTLE.at[1] - 8];

/** O mínimo de um canvas: retângulos com transparência, que é tudo que os desenhos usam. */
function surface(width, height) {
  const data = new Uint8ClampedArray(width * height * 4);
  return {
    canvas: { width, height },
    data,
    fillStyle: "#000000",
    getImageData: () => ({ data: data.slice() }),
    fillRect(x, y, w, h) {
      const hex = this.fillStyle.slice(1);
      const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
      const [r, g, b, a = 255] = full.match(/../g).map((c) => parseInt(c, 16));
      const k = a / 255;
      for (let j = Math.max(0, y); j < Math.min(height, y + h); j++)
        for (let i = Math.max(0, x); i < Math.min(width, x + w); i++) {
          const at = (j * width + i) * 4;
          [r, g, b].forEach((c, n) => (data[at + n] = c * k + data[at + n] * (1 - k)));
          data[at + 3] = Math.max(data[at + 3], a);
        }
    },
  };
}
/** Copia ampliando sem borrar. */
function stamp(to, from, x, y, scale) {
  const { width, height } = from.canvas;
  for (let j = 0; j < height * scale; j++)
    for (let i = 0; i < width * scale; i++) {
      const [px, py] = [x + i, y + j];
      if (px < 0 || py < 0 || px >= to.canvas.width || py >= to.canvas.height) continue;
      const source = (Math.floor(j / scale) * width + Math.floor(i / scale)) * 4;
      if (from.data[source + 3]) to.data.set(from.data.subarray(source, source + 4), (py * to.canvas.width + px) * 4);
    }
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc = (bytes) => {
  let c = 0xffffffff;
  for (const byte of bytes) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function png({ canvas: { width, height }, data }) {
  const rows = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) rows.set(data.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
  const chunk = (type, body) => {
    const content = Buffer.concat([Buffer.from(type), body]);
    const size = Buffer.alloc(4);
    const check = Buffer.alloc(4);
    size.writeUInt32BE(body.length);
    check.writeUInt32BE(crc(content));
    return Buffer.concat([size, content, check]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header.set([8, 6], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// Tons de cada terra: base, sombra, detalhe.
const lands = [
  ["#3f8f63", "#357c5a", "#6cc07a"],
  ["#a8683f", "#965a3a", "#d99b52"],
  ["#6a6284", "#5c5577", "#8f87ab"],
  ["#8a7fb8", "#7b70a8", "#b9aee0"],
  ["#2f7a6c", "#286a62", "#55ab86"],
  ["#4a8fb5", "#3f7fa6", "#8fd0de"],
  ["#5b3a9a", "#4e3189", "#9a62e0"],
];
const water = ["#25307a", "#2d3b92", "#5a78d6"];
function tree(ctx, x, y, tone) {
  rect(ctx, "#160b2855", x - 5, y, 11, 2);
  rect(ctx, "#5a3628", x - 1, y - 4, 3, 5);
  disc(ctx, "#160b28", x, y - 10, 7, 7);
  disc(ctx, tone[1], x, y - 10, 6, 6);
  disc(ctx, tone[0], x - 1, y - 12, 4, 3);
  rect(ctx, tone[2], x - 3, y - 14, 3, 1);
  rect(ctx, tone[2], x - 4, y - 12, 1, 1);
}
function pine(ctx, x, y, tone) {
  rect(ctx, "#160b2855", x - 5, y, 11, 2);
  rect(ctx, "#5a3628", x - 1, y - 3, 3, 4);
  for (let i = 0; i < 14; i++) {
    const half = Math.floor(i / 2) - (i > 7 ? 2 : 0) + 1;
    rect(ctx, "#160b28", x - half - 1, y - 17 + i, half * 2 + 3);
    rect(ctx, i % 5 > 2 ? tone[1] : tone[0], x - half, y - 17 + i, half * 2 + 1);
    rect(ctx, tone[2], x - half, y - 17 + i, 1);
  }
}
function rock(ctx, x, y) {
  disc(ctx, "#160b28", x, y - 2, 6, 4);
  disc(ctx, "#7a7396", x, y - 2, 5, 3);
  rect(ctx, "#b5aecb", x - 3, y - 4, 4, 1);
}
/** Parede com telhado; as janelas acendem à noite. */
function house(ctx, x, y, w, h, wall, roof, light) {
  rect(ctx, "#160b2866", x - 2, y, w + 5, 2);
  rect(ctx, "#160b28", x - 1, y - h - 1, w + 2, h + 2);
  rect(ctx, wall, x, y - h, w, h);
  rect(ctx, "#00000022", x + w - 3, y - h, 3, h);
  for (let i = 0; i < 7; i++) {
    rect(ctx, "#160b28", x - 4 + i, y - h - 1 - i, w + 8 - i * 2);
    rect(ctx, i === 0 ? light : roof, x - 3 + i, y - h - 1 - i, w + 6 - i * 2);
  }
  rect(ctx, "#4a2c3a", x + Math.floor(w / 2) - 2, y - 6, 4, 6);
  for (let i = 3; i < w - 3; i += 6)
    if (Math.abs(i - w / 2) > 3)
      rect(ctx, "#ffe08a", x + i, y - h + 3, 3, 3);
}
const landmarks = [
  (c, x, y) => {
    house(c, x - 8, y, 17, 10, "#f0dcc0", "#3aa06a", "#8be08f");
    house(c, x + 16, y + 3, 12, 8, "#e6cfae", "#2e8a5a", "#6cc07a");
  },
  (c, x, y) => {
    house(c, x - 14, y, 28, 11, "#e9c79a", "#c2452f", "#ff8a4c");
    rect(c, "#160b28", x + 17, y - 6, 10, 7);
    rect(c, "#ffb627", x + 18, y - 5, 8, 4);
    rect(c, "#fff", x + 23, y - 4, 2, 2);
    rect(c, "#160b28", x + 19, y - 1, 2, 2);
    rect(c, "#160b28", x + 23, y - 1, 2, 2);
  },
  (c, x, y) => {
    rect(c, "#160b28", x + 5, y - 28, 7, 18);
    rect(c, "#8b4a5a", x + 6, y - 27, 5, 18);
    rect(c, "#c9c2dd", x + 5, y - 33, 5, 3);
    rect(c, "#e6e1f2", x + 8, y - 37, 6, 4);
    house(c, x - 12, y, 24, 11, "#a9a2c4", "#4a4470", "#726aa0");
  },
  (c, x, y) => {
    rect(c, "#160b28", x - 17, y - 20, 35, 22);
    rect(c, "#d9d2ee", x - 16, y - 19, 33, 20);
    for (let i = 0; i < 6; i++) {
      rect(c, "#8d84b3", x - 14 + i * 6, y - 13, 2, 12);
      rect(c, "#fff", x - 13 + i * 6 - 2, y - 13, 1, 12);
    }
    for (let i = 0; i < 8; i++) {
      rect(c, "#160b28", x - 19 + i * 2, y - 20 - i, 39 - i * 4);
      rect(c, i ? "#f3efff" : "#ffd76a", x - 18 + i * 2, y - 20 - i, 37 - i * 4);
    }
    rect(c, "#a79ecb", x - 19, y, 39, 2);
  },
  (c, x, y) => {
    house(c, x - 16, y, 32, 10, "#dfe7d2", "#2b5fb0", "#6a9cf0");
    rect(c, "#160b28", x - 5, y - 30, 11, 22);
    rect(c, "#eef2e2", x - 4, y - 29, 9, 20);
    rect(c, "#2b5fb0", x - 5, y - 32, 11, 3);
    disc(c, "#ffe08a", x, y - 24, 3);
    rect(c, "#160b28", x, y - 26, 1, 3);
    rect(c, "#160b28", x, y - 24, 2, 1);
  },
  (c, x, y) => {
    for (let i = 0; i < 26; i++) {
      const half = 4 + Math.floor(i / 9);
      rect(c, "#160b28", x - half - 1, y - 26 + i, half * 2 + 3);
      rect(c, Math.floor(i / 6) % 2 ? "#ff7a8a" : "#fff5f0", x - half, y - 26 + i, half * 2 + 1);
    }
    rect(c, "#160b28", x - 6, y - 33, 13, 8);
    rect(c, "#ffe08a", x - 4, y - 32, 9, 5);
    rect(c, "#c2452f", x - 5, y - 35, 11, 3);
  },
  (c, x, y) => {
    [[-14, 20], [-3, 32], [8, 24]].forEach(([dx, h], i) => {
      rect(c, "#160b28", x + dx - 1, y - h - 1, 11, h + 2);
      rect(c, ["#3c2a78", "#4d3796", "#34246b"][i], x + dx, y - h, 9, h);
      for (let r = 3; r < h - 3; r += 4)
        for (let k = 1; k < 8; k += 3)
          if ((r + k + i) % 5)
            rect(c, (r + k) % 3 ? "#5fe0ff" : "#ff8ae0", x + dx + k, y - h + r, 2, 2);
    });
    rect(c, "#5fe0ff", x + 1, y - 39, 1, 7);
  },
];
function castle(ctx, x, y) {
  const tower = (tx, h, w) => {
    rect(ctx, "#160b28", tx - 1, y - h - 1, w + 2, h + 2);
    rect(ctx, "#cdb8f0", tx, y - h, w, h);
    rect(ctx, "#a88bdc", tx + w - 3, y - h, 3, h);
    for (let i = 0; i < 9; i++) {
      const half = Math.floor(((i + 2) * (w + 4)) / 22);
      const mid = tx + Math.floor(w / 2);
      rect(ctx, "#160b28", mid - half - 1, y - h - 10 + i, half * 2 + 3);
      rect(ctx, "#8200da", mid - half, y - h - 10 + i, half * 2 + 1);
    }
    rect(ctx, "#ffe08a", tx + Math.floor(w / 2) - 1, y - h + 5, 3, 4);
  };
  rect(ctx, "#160b2866", x - 26, y, 54, 3);
  tower(x - 5, 34, 11);
  rect(ctx, "#160b28", x - 18, y - 17, 37, 18);
  rect(ctx, "#bda4e8", x - 17, y - 16, 35, 16);
  for (let i = 0; i < 6; i++)
    rect(ctx, "#bda4e8", x - 17 + i * 6, y - 19, 4, 3);
  tower(x - 25, 25, 10);
  tower(x + 16, 25, 10);
  rect(ctx, "#160b28", x - 4, y - 11, 9, 11);
  rect(ctx, "#ffd76a", x - 2, y - 9, 5, 9);
}
const segmentDistance = (px, py, [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
};
/** Pinta o mundo inteiro uma vez. `phase` alterna o brilho da água. */
function drawWorld(ctx, phase) {
  const { width, height } = WORLD;
  const next = random(23);
  const noise = Array.from({ length: 32 * 20 }, next);
  const smooth = (x, y) => {
    const [gx, gy] = [x / 14, y / 14];
    const [ix, iy] = [Math.floor(gx), Math.floor(gy)];
    const [fx, fy] = [gx - ix, gy - iy];
    const n = (a, b) => noise[(b % 20) * 32 + (a % 32)];
    return (n(ix, iy) * (1 - fx) + n(ix + 1, iy) * fx) * (1 - fy) + (n(ix, iy + 1) * (1 - fx) + n(ix + 1, iy + 1) * fx) * fy;
  };
  const roads = [...places.map((_, i) => routeTo(i)), routeTo(LAST_STOP)];
  const segments = roads.flatMap((road) => road.slice(1).map((to, i) => [road[i], to]));
  const roadAt = (x, y) => Math.min(...segments.map(([a, b]) => segmentDistance(x, y, a, b)));
  const shore = (x, y) => Math.min(x, y, width - 1 - x, height - 1 - y) - 5 - smooth(x, y) * 12;
  const landAt = (x, y) => {
    const wobble = (smooth(x + 90, y + 40) - 0.5) * 34;
    let best = 0;
    let min = Infinity;
    places.forEach(({ at }, i) => {
      const d = Math.hypot(x - at[0] + wobble, (y - at[1]) * 1.25 + wobble);
      if (d < min)
        [min, best] = [d, i];
    });
    return best;
  };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const coast = shore(x, y);
      const grain = next();
      if (coast < 0) {
        const wave = (x + y * 3 + phase * 6) % 23 < 4 && y % 5 === 0;
        rect(ctx, coast > -2 ? "#8fb4f0" : wave ? water[2] : coast > -7 ? water[1] : water[0], x, y);
        continue;
      }
      const tone = lands[landAt(x, y)];
      const road = roadAt(x, y);
      if (coast < 3 && road > 6)
        rect(ctx, grain > 0.85 ? "#d6b07e" : "#ecc992", x, y);
      else if (road < 4)
        rect(ctx, grain > 0.9 ? "#c39a72" : road > 3 ? "#d0a87c" : "#e3bf92", x, y);
      else if (road < 5.2)
        rect(ctx, "#6b4a52", x, y);
      else
        rect(ctx, grain > 0.985 ? tone[2] : smooth(x * 2, y * 2) > 0.55 ? tone[1] : tone[0], x, y);
    }
  // Prédios ficam atrás (acima) do ponto onde o protagonista para.
  const sites = places.map(({ at }) => [at[0], at[1] - 13]);
  const free = (x, y) => shore(x, y) > 6 &&
    roadAt(x, y) > 11 &&
    roadAt(x, y - 12) > 7 &&
    sites.every(([sx, sy]) => Math.abs(x - sx) > 36 || y < sy - 36 || y > sy + 34) &&
    Math.hypot(x - KEEP[0], y - KEEP[1] + 16) > 44;
  const spots = [];
  for (let i = 0; i < 2600 && spots.length < 120; i++) {
    const spot = [Math.floor(next() * width), Math.floor(next() * height)];
    if (free(...spot) && spots.every(([x, y]) => Math.hypot(x - spot[0], (y - spot[1]) * 1.4) > 11))
      spots.push(spot);
  }
  const items = spots.map(([x, y]) => {
    const land = landAt(x, y);
    const pick = next();
    const tone = lands[land];
    const paint = () => pick > 0.86 || (land === 2 && pick > 0.4) ? rock(ctx, x, y) : land === 4 || land === 2 || land === 6 ? pine(ctx, x, y, tone) : tree(ctx, x, y, tone);
    return { y, paint };
  });
  sites.forEach(([x, y], i) => items.push({ y, paint: () => landmarks[i](ctx, x, y) }));
  items.push({ y: KEEP[1], paint: () => castle(ctx, ...KEEP) });
  items.sort((a, b) => a.y - b.y).forEach((item) => item.paint());
}
/** Cenários de batalha: céu, montanhas e chão de cada terra. */
const arenas = [
  { sky: ["#1b0f3a", "#2a1552", "#45206f", "#6b2f86", "#a1467f", "#dd7a72"], hills: ["#4a2572", "#33195a"], floor: ["#6cc07a", "#357c5a", "#2d6b52"], wood: ["#285f52", "#1f4c48", "#4a9a72"], prop: pine },
  { sky: ["#2a1240", "#4d1c4f", "#80305a", "#b84a55", "#e87a4f", "#ffc070"], hills: ["#7a3348", "#542540"], floor: ["#d99b52", "#a8683f", "#8a5435"], wood: ["#b8683a", "#8a4a30", "#e8a050"], prop: tree },
  { sky: ["#12142e", "#1e2244", "#33365f", "#524f7c", "#7d7498", "#aaa0b8"], hills: ["#3b3a5e", "#292846"], floor: ["#8f87ab", "#6a6284", "#575072"], wood: null, prop: rock },
  { sky: ["#1a1a48", "#2f2f70", "#50509a", "#7d78c0", "#b0a4dc", "#e6d4f0"], hills: ["#6a62a4", "#4d4785"], floor: ["#b9aee0", "#8a7fb8", "#766ba4"], wood: null, prop: column },
  { sky: ["#071f30", "#0e3646", "#1a5458", "#2f7a68", "#62a878", "#b6d890"], hills: ["#1d5650", "#143f42"], floor: ["#55ab86", "#2f7a6c", "#27685e"], wood: ["#24685a", "#1a4d48", "#4fa07c"], prop: pine },
  { sky: ["#0c1c4a", "#163470", "#28589a", "#4588bd", "#78b8d6", "#c4ecec"], hills: ["#2f6090", "#214a78"], floor: ["#ecc992", "#d6b07e", "#c49c6c"], wood: ["#4a9ac0", "#357ba4", "#8fd0de"], prop: tree },
  { sky: ["#08061c", "#150b38", "#2a1160", "#4c1a8c", "#8a2ab0", "#e048b0"], hills: ["#2c1560", "#1d0e44"], floor: ["#9a62e0", "#4e3189", "#40277a"], wood: null, prop: neon },
];

function column(ctx, x, y) {
  rect(ctx, "#160b28", x - 5, y - 27, 11, 29);
  rect(ctx, "#e6e0f6", x - 4, y - 26, 9, 27);
  rect(ctx, "#a79ecb", x + 2, y - 23, 2, 21);
  rect(ctx, "#a79ecb", x - 2, y - 23, 1, 21);
  rect(ctx, "#ffd76a", x - 5, y - 26, 11, 2);
}
function neon(ctx, x, y) {
  const h = 24 + (x % 4) * 9;
  rect(ctx, "#160b28", x - 7, y - h, 15, h + 1);
  rect(ctx, "#2c1c62", x - 6, y - h + 1, 13, h);
  for (let r = 4; r < h - 3; r += 5) for (let k = 0; k < 3; k++) if ((r + k + x) % 4) rect(ctx, (r + k) % 3 ? "#5fe0ff" : "#ff8ae0", x - 4 + k * 4, y - h + r, 2, 2);
}

function drawArena(ctx, index) {
  const { sky, hills, floor, wood, prop } = arenas[index];
  const next = random(7 + index);
  const { width, height } = ARENA;
  const horizon = 128;
  for (let y = 0; y < horizon; y++)
    for (let x = 0; x < width; x++) {
      const level = (y / horizon) * (sky.length - 1);
      const band = Math.floor(level);
      // Transição em trama, como nos consoles de 16 bits.
      const threshold = [0.2, 0.7, 0.95, 0.45][(x % 2) + (y % 2) * 2];
      rect(ctx, sky[Math.min(sky.length - 1, band + (level - band > threshold ? 1 : 0))], x, y);
    }
  for (let i = 0; i < 70; i++)
    rect(ctx, next() > 0.7 ? "#ffffff" : "#c9a8ff", next() * width, next() * 70);
  disc(ctx, "#ffe9c9", 330, 34, 13);
  disc(ctx, sky[1], 325, 31, 11);
  const ridge = (base, amp, color, step) => {
    for (let x = 0; x < width; x++) {
      const h = base - Math.abs(((x + step * 7) % (step * 2)) - step) * (amp / step) - Math.floor(((x * 7) % 13) / 5);
      rect(ctx, color, x, h, 1, horizon - h);
    }
  };
  ridge(120, 46, hills[0], 58);
  ridge(128, 30, hills[1], 37);
  for (let y = horizon; y < height; y++)
    for (let x = 0; x < width; x++) {
      const grain = next();
      rect(ctx, y < horizon + 3 || grain > 0.97 ? floor[0] : (y + Math.floor(x / 9)) % 9 < 4 ? floor[1] : floor[2], x, y);
    }
  for (let i = 0; i < 16; i++) prop(ctx, Math.floor(i * 31 + next() * 14), horizon + 2 + Math.floor(next() * 4), wood);
}

const out = new URL("../public/journey/", import.meta.url);
mkdirSync(out, { recursive: true });
const save = (name, image, folder = out) => writeFileSync(new URL(name, folder), png(image));

const [map, shimmer] = [0, 1].map((phase) => {
  const image = surface(WORLD.width, WORLD.height);
  drawWorld(image, phase);
  return image;
});
save("map.png", map);
// Só o que muda entre os dois quadros: o brilho da água.
for (let i = 0; i < map.data.length; i += 4)
  if ([0, 1, 2].every((n) => map.data[i + n] === shimmer.data[i + n])) shimmer.data.fill(0, i, i + 4);
save("sea.png", shimmer);

places.forEach(({ jobId }, index) => {
  const image = surface(ARENA.width, ARENA.height);
  drawArena(image, index);
  save(`arena-${jobId}.png`, image);
});

// Fundo da prévia de links (1200 x 630); o nome é escrito por opengraph-image.tsx.
const card = surface(1200, 630);
stamp(card, map, -168, -96, 4);
const hero = surface(HERO.width, HERO.height);
drawHero(hero, 0, "idle");
stamp(card, hero, 60, 300, 8);
const boss = surface(BOSS.width, BOSS.height);
drawReactBoss(boss, 2);
stamp(card, boss, 800, 255, 5);
save("og.png", card, new URL("../src/assets/", import.meta.url));
