import storyData from "@/content/story.json";
import type { Localized } from "./content";

/** Resumo em primeira pessoa de cada trabalho. `via` é a tecnologia trazida do trabalho anterior. */
export type Chapter = { jobId: string; via: string | null; text: Localized };

const chapters: Chapter[] = storyData;
export const chapterFor = (jobId: string) => chapters.find((chapter) => chapter.jobId === jobId);
