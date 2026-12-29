import bossData from "@/content/bosses.json";
import { getJob, getSkill, type Localized } from "@/lib/content";
import { bossSprites } from "./bosses";
import { moveEffects } from "./effects";
import { itemIds, type ItemId } from "./items";
import { places } from "./map";

export type Boss = {
  /** Id em skills.json. O desenho correspondente fica em bosses.ts. */
  skill: string;
  title: Localized;
  /** Só para uma parada que não é um trabalho: o nome no mapa, o título e a dica do painel. */
  place?: { name: Localized; title: Localized; hint: Localized };
  /** Texto da vitória; sem ele, vale o resumo do trabalho em story.json. */
  story?: Localized;
  intro: Localized;
  /** Golpes do protagonista: coisas feitas naquele trabalho. Todos juntos vencem o boss. */
  moves: { name: Localized; log: Localized; /** Animação, em effects.ts. */ fx: string }[];
  /** Respostas do boss, uma entre cada golpe. */
  attacks: Localized[];
  /** Item ganho na vitória; o desenho fica em items.ts e, no corpo do protagonista, em hero.ts. */
  reward: { item: string; name: Localized; text: Localized };
};

const bosses: Record<string, Boss> = bossData;

export const regions = places.map(({ id, jobId }) => {
  const job = getJob(jobId);
  const boss = bosses[id];
  if (!boss || !job.skills.includes(boss.skill) || !bossSprites[boss.skill])
    throw new Error(`bosses.json: "${id}" needs a boss with a sprite, chosen from the skills of that job.`);
  const unknown = boss.moves.find(({ fx }) => !moveEffects[fx]);
  if (unknown) throw new Error(`bosses.json: "${id}" uses the unknown move effect "${unknown.fx}".`);
  const item = itemIds.find((known) => known === boss.reward.item);
  if (!item) throw new Error(`bosses.json: "${id}" gives the unknown item "${boss.reward.item}".`);
  return { id, item, job, boss, name: getSkill(boss.skill).name };
});
export type Region = (typeof regions)[number];

/** Itens de quem já venceu estas regiões. */
export const gearFrom = (cleared: string[]): ItemId[] => regions.filter(({ id }) => cleared.includes(id)).map(({ item }) => item);

/** Número da região no mapa (a partir de 1) e o boss de um trabalho. */
export function regionFor(jobId: string) {
  const index = regions.findIndex((region) => region.job.id === jobId);
  if (index < 0) throw new Error(`map.ts: "${jobId}" has no place on the map.`);
  return { ...regions[index], number: index + 1 };
}
/** Região em que a tecnologia é o boss, se houver. */
export const regionWithBoss = (skillId: string) => regions.find((region) => region.boss.skill === skillId);
