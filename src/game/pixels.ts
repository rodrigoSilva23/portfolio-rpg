/** Desenho em pixel art feito por código: tudo em pixels inteiros, ampliado depois pelo CSS. */
export type Ctx = CanvasRenderingContext2D;
export type Draw = (ctx: Ctx, frame: number) => void;

const OUTLINE = "#160b28";

export const rect = (ctx: Ctx, color: string, x: number, y: number, w = 1, h = 1) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};

export function disc(ctx: Ctx, color: string, cx: number, cy: number, rx: number, ry = rx) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.5)));
    rect(ctx, color, cx - half, cy + y, half * 2 + 1);
  }
}

/** Contorno de um pixel em volta do que já foi desenhado. */
export function outline(ctx: Ctx, color = OUTLINE) {
  const { width, height } = ctx.canvas;
  const { data } = ctx.getImageData(0, 0, width, height);
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) rect(ctx, color, x, y);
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
