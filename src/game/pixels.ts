/**
 * Pixel art feita por código. Cada desenho é pintado numa grade de pixels inteiros e ampliado depois pelo CSS.
 * O volume vem de rampas: listas de cores do escuro ao claro, escolhidas pixel a pixel conforme a luz.
 */
export type Draw = (p: Pixels, frame: number) => void;
export type Ramp = readonly string[];
export type Texture = (x: number, y: number) => number;
type Vertex = readonly [number, number];

export const INK = "#160b28";
/** Luz do alto, à esquerda. */
const LIGHT = [-0.5, -0.66, 0.56];
/** Trama 4x4, que mistura dois tons vizinhos como nos consoles antigos. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16 - 0.5);

const parsed = new Map<string, number[]>();
function rgba(color: string) {
  let value = parsed.get(color);
  if (!value) {
    const hex = color.slice(1);
    value = [0, 2, 4, 6].map((i) => (hex.length > i ? parseInt(hex.slice(i, i + 2), 16) : 255));
    parsed.set(color, value);
  }
  return value;
}

export class Pixels {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
  private layer?: Pixels;
  /** Área já pintada [x0, y0, x1, y1], para não varrer a grade inteira. */
  private box = [Infinity, Infinity, -1, -1];

  constructor(width: number, height: number, data = new Uint8ClampedArray(width * height * 4)) {
    this.width = width;
    this.height = height;
    this.data = data;
  }

  clear() {
    this.data.fill(0);
    this.box = [Infinity, Infinity, -1, -1];
  }

  solid(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height && this.data[(y * this.width + x) * 4 + 3] > 0;
  }

  /** Cor em #rrggbb ou #rrggbbaa. */
  dot(color: string, x: number, y: number) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const [r, g, b, a] = rgba(color);
    const { data, box } = this;
    if (x < box[0]) box[0] = x;
    if (y < box[1]) box[1] = y;
    if (x > box[2]) box[2] = x;
    if (y > box[3]) box[3] = y;
    const at = (y * this.width + x) * 4;
    const k = data[at + 3] ? a / 255 : 1;
    data[at] = r * k + data[at] * (1 - k);
    data[at + 1] = g * k + data[at + 1] * (1 - k);
    data[at + 2] = b * k + data[at + 2] * (1 - k);
    data[at + 3] = Math.max(data[at + 3], a);
  }

  rect(color: string, x: number, y: number, w = 1, h = 1) {
    x = Math.round(x);
    y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(color, x + i, y + j);
  }

  line(color: string, x0: number, y0: number, x1: number, y1: number, size = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const half = (size - 1) / 2;
    for (let i = 0; i <= steps; i++) this.rect(color, x0 + ((x1 - x0) * i) / steps - half, y0 + ((y1 - y0) * i) / steps - half, size, size);
  }

  disc(color: string, cx: number, cy: number, rx: number, ry = rx) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) this.dot(color, x, y);
  }

  ring(color: string, cx: number, cy: number, rx: number, ry = rx, size = 1) {
    const steps = Math.ceil(Math.max(rx, ry) * 7);
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      this.rect(color, cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, size, size);
    }
  }

  /** Um tom da rampa: 0 é sombra e 1 é luz. */
  tone(ramp: Ramp, value: number, x: number, y: number, grain = 0.5) {
    const last = ramp.length - 1;
    const level = Math.round(value * last + BAYER[(y & 3) * 4 + (x & 3)] * grain);
    this.dot(ramp[Math.max(0, Math.min(last, level))], x, y);
  }

  private lit(ramp: Ramp, nx: number, ny: number, x: number, y: number, texture?: Texture) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const light = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
    // Um pouco de luz refletida separa a borda escura do fundo.
    const bounce = nx * 0.6 + ny * 0.5 > 0.62 ? 0.12 : 0;
    this.tone(ramp, 0.42 + light * 0.56 + bounce + (texture ? texture(x, y) : 0), x, y);
  }

  /** Volume arredondado. `square` acima de 2 deixa a forma mais quadrada. */
  ball(ramp: Ramp, cx: number, cy: number, rx: number, ry = rx, texture?: Texture, square = 2) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / (rx + 0.3);
        const ny = (y - cy) / (ry + 0.3);
        const edge = Math.abs(nx) ** square + Math.abs(ny) ** square;
        if (edge > 1) continue;
        const r = Math.hypot(nx, ny) || 1;
        const k = edge ** (1 / square) / r;
        this.lit(ramp, nx * k, ny * k, x, y, texture);
      }
  }

  /** Tubo que passa pelos pontos [x, y, raio]: braços, caudas, troncos e pescoços. */
  limb(ramp: Ramp, points: readonly (readonly [number, number, number])[], texture?: Texture) {
    const reach = Math.max(...points.map(([, , r]) => r)) + 1;
    const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
    for (let y = Math.floor(Math.min(...ys) - reach); y <= Math.max(...ys) + reach; y++)
      for (let x = Math.floor(Math.min(...xs) - reach); x <= Math.max(...xs) + reach; x++) {
        let best = 1.0001;
        let [nx, ny] = [0, 0];
        for (let i = 1; i < points.length; i++) {
          const [ax, ay, ar] = points[i - 1];
          const [bx, by, br] = points[i];
          const [dx, dy] = [bx - ax, by - ay];
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
          const r = ar + (br - ar) * t + 0.3;
          const [ox, oy] = [(x - ax - dx * t) / r, (y - ay - dy * t) / r];
          const d = Math.hypot(ox, oy);
          if (d < best) [best, nx, ny] = [d, ox, oy];
        }
        if (best <= 1) this.lit(ramp, nx, ny, x, y, texture);
      }
  }

  /** Polígono; com uma rampa, clareia de baixo para cima. */
  poly(fill: string | Ramp, points: readonly Vertex[], texture?: Texture) {
    const ys = points.map(([, y]) => y);
    const [top, bottom] = [Math.floor(Math.min(...ys)), Math.ceil(Math.max(...ys))];
    for (let y = top; y <= bottom; y++) {
      const cuts: number[] = [];
      points.forEach(([ax, ay], i) => {
        const [bx, by] = points[(i + 1) % points.length];
        if (ay <= y !== by <= y) cuts.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        for (let x = Math.round(cuts[i]); x <= cuts[i + 1]; x++)
          if (typeof fill === "string") this.dot(fill, x, y);
          else this.tone(fill, 0.85 - ((y - top) / (bottom - top || 1)) * 0.65 + (texture ? texture(x, y) : 0), x, y);
    }
  }

  /** Contorno de um pixel em volta do que já foi desenhado. */
  outline(color = INK) {
    const { width, height, data } = this;
    const [x0, y0, x1, y1] = this.box;
    const edge: number[] = [];
    for (let y = Math.max(0, y0 - 1); y <= Math.min(height - 1, y1 + 1); y++)
      for (let x = Math.max(0, x0 - 1); x <= Math.min(width - 1, x1 + 1); x++)
        if (!data[(y * width + x) * 4 + 3] && (this.solid(x - 1, y) || this.solid(x + 1, y) || this.solid(x, y - 1) || this.solid(x, y + 1))) edge.push(x, y);
    for (let i = 0; i < edge.length; i += 2) this.dot(color, edge[i], edge[i + 1]);
  }

  /** Desenha uma peça à parte, com contorno próprio, e a coloca por cima. */
  part(edge: string, draw: (p: Pixels) => void) {
    const layer = (this.layer ??= new Pixels(this.width, this.height));
    layer.clear();
    draw(layer);
    layer.outline(edge);
    const [x0, y0, x1, y1] = layer.box;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = (y * this.width + x) * 4;
        if (layer.data[i + 3]) for (let n = 0; n < 4; n++) this.data[i + n] = layer.data[i + n];
      }
    this.box = [Math.min(this.box[0], x0), Math.min(this.box[1], y0), Math.max(this.box[2], x1), Math.max(this.box[3], y1)];
  }

  /** Clareia tudo que já foi desenhado: o instante do impacto. */
  flash(amount: number) {
    for (let i = 0; i < this.data.length; i += 4) if (this.data[i + 3]) for (let n = 0; n < 3; n++) this.data[i + n] += (255 - this.data[i + n]) * amount;
  }
}

/** Quadros de uma volta completa das animações dos bosses. */
export const LOOP = 36;
/** Guarda os quadros já desenhados: a segunda volta da animação não custa nada. */
export function looped(draw: Draw): Draw {
  const frames: Uint8ClampedArray[] = [];
  return (p, frame) => {
    const at = frame % LOOP;
    if (frames[at]) return p.data.set(frames[at]);
    draw(p, at);
    frames[at] = p.data.slice();
  };
}

/** Números aleatórios sempre iguais, para o mapa não mudar a cada visita. */
export function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Ruído fixo por posição, de 0 a 1. */
export const hash = (x: number, y: number) => {
  let n = Math.imul(Math.round(x), 374761393) ^ Math.imul(Math.round(y) + 101, 668265263);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
