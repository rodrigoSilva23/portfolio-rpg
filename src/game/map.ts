/** Geografia da jornada, em pixels do mapa. Compartilhada com scripts/draw-journey.mjs. */
export type Point = [number, number];
export type Place = { jobId: string; at: Point; /** Caminho desde a parada anterior. */ road: Point[] };

export const WORLD = { width: 384, height: 208 };
export const ARENA = { width: 480, height: 200 };
export const START: Point = [32, 166];

export const places: Place[] = [
  { jobId: "green-servicos", at: [96, 156], road: [[58, 166], [70, 156]] },
  { jobId: "flash-entregas", at: [160, 118], road: [[124, 156], [134, 146], [134, 118]] },
  { jobId: "tech-system", at: [84, 72], road: [[134, 118], [122, 98], [112, 98], [100, 72]] },
  { jobId: "justica-federal", at: [174, 48], road: [[116, 72], [124, 48]] },
  { jobId: "ufba", at: [246, 80], road: [[204, 48], [216, 58], [216, 80]] },
  { jobId: "aquarela", at: [232, 154], road: [[262, 90], [262, 140], [250, 154]] },
  { jobId: "smartwork", at: [324, 140], road: [[250, 154], [262, 166], [290, 166], [304, 140]] },
];
/** Última parada, depois de todos os bosses. */
export const CASTLE: Pick<Place, "at" | "road"> = { at: [336, 66], road: [[346, 124], [346, 96], [336, 84]] };

const stops = [...places, CASTLE];
export const LAST_STOP = stops.length - 1;
export const stopAt = (index: number): Point => (index < 0 ? START : stops[index].at);
/** Caminho completo da parada anterior até esta. */
export const routeTo = (index: number): Point[] => [stopAt(index - 1), ...stops[index].road, stops[index].at];
