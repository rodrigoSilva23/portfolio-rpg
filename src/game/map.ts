/** Geografia da jornada, em unidades do mapa. Compartilhada com scripts/draw-journey.mjs. */
export type Point = [number, number];
export type Place = {
  /** Chave em bosses.json e do progresso salvo; é o id do trabalho, menos no boss final. */
  id: string;
  jobId: string;
  at: Point;
  /** Pé da construção em relação à parada. Sem isto, ela fica logo atrás. */
  site?: Point;
  /** Caminho desde a parada anterior. */ road: Point[] };

export const WORLD = { width: 384, height: 208 };
/** Pixels de arte por unidade do mapa. */
export const DENSITY = 2;
/** Quadros do vento e da água: o primeiro é map.png e os outros ficam em wind.png. */
export const WIND = 4;
export const ARENA = { width: 960, height: 400 };
export const START: Point = [32, 166];

export const places: Place[] = [
  { id: "green-servicos", jobId: "green-servicos", at: [96, 156], road: [[58, 166], [70, 156]] },
  { id: "flash-entregas", jobId: "flash-entregas", at: [160, 118], road: [[124, 156], [134, 146], [134, 118]] },
  { id: "tech-system", jobId: "tech-system", at: [84, 72], road: [[134, 118], [122, 98], [112, 98], [100, 72]] },
  { id: "justica-federal", jobId: "justica-federal", at: [174, 48], road: [[116, 72], [124, 48]] },
  { id: "ufba", jobId: "ufba", at: [246, 80], road: [[204, 48], [216, 58], [216, 80]] },
  { id: "aquarela", jobId: "aquarela", at: [232, 154], road: [[262, 90], [262, 140], [250, 154]] },
  { id: "smartwork", jobId: "smartwork", at: [324, 140], road: [[250, 154], [262, 166], [290, 166], [304, 140]] },
  { id: "oraculo", jobId: "smartwork", at: [348, 108], site: [16, -2], road: [[346, 126]] },
];
/** Última parada, depois de todos os bosses. */
export const CASTLE: Pick<Place, "at" | "road"> = { at: [336, 66], road: [[346, 96], [336, 84]] };

/** Pé de cada construção; os prédios ficam atrás (acima) do ponto onde o protagonista para. */
export const siteOf = (index: number): Point => {
  const { at, site = [0, -13] } = places[index];
  return [at[0] + site[0], at[1] + site[1]];
};
export const CASTLE_SITE: Point = [CASTLE.at[0], CASTLE.at[1] - 8];

const stops = [...places, CASTLE];
export const LAST_STOP = stops.length - 1;
export const stopAt = (index: number): Point => (index < 0 ? START : stops[index].at);
/** Caminho completo da parada anterior até esta. */
export const routeTo = (index: number): Point[] => [stopAt(index - 1), ...stops[index].road, stops[index].at];
