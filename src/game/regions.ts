import bossData from "@/content/bosses.json";
import { getJob, getSkill, type Localized } from "@/lib/content";
import { bossSprites } from "./bosses";
import { places } from "./map";

export type Boss = {
  /** Id em skills.json. O desenho correspondente fica em bosses.ts. */
  skill: string;
  title: Localized;
  intro: Localized;
  /** Golpes do protagonista: coisas feitas naquele trabalho. Todos juntos vencem o boss. */
  moves: { name: Localized; log: Localized }[];
  /** Respostas do boss, uma entre cada golpe. */
  attacks: Localized[];
};

const bosses: Record<string, Boss> = bossData;

export const regions = places.map(({ jobId }) => {
  const job = getJob(jobId);
  const boss = bosses[jobId];
  if (!boss || !job.skills.includes(boss.skill) || !bossSprites[boss.skill])
    throw new Error(`bosses.json: "${jobId}" needs a boss with a sprite, chosen from the skills of that job.`);
  return { job, boss, name: getSkill(boss.skill).name };
});
export type Region = (typeof regions)[number];
