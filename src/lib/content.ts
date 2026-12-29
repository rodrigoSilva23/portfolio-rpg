import type { Locale } from "@/i18n/routing";
import educationData from "@/content/education.json";
import jobsData from "@/content/jobs.json";
import profileData from "@/content/profile.json";
import projectsData from "@/content/projects.json";
import skillsData from "@/content/skills.json";
import topicsData from "@/content/topics.json";

export type Localized = Record<Locale, string>;

export type SkillGroup = "ai" | "backend" | "frontend" | "mobile" | "infra" | "architecture";
export type Skill = { id: string; name: Localized; group: SkillGroup; aliases: string[] };
export type Topic = { id: string; name: Localized; aliases: string[] };
export type Job = {
  id: string;
  role: Localized;
  company: string;
  shortName: string;
  /** Outros nomes que o assistente reconhece. */
  aliases: string[];
  start: string;
  end: string | null;
  skills: string[];
  topics: string[];
  highlights: Localized[];
};
export type Project = {
  slug: string;
  jobId: string;
  title: Localized;
  summary: Localized;
  flow: { name: Localized; does: Localized }[];
  links: { label: string; url: string }[];
};
export type Education = { title: Localized; school: string; start: string; end: string };

export const profile = profileData;
export const skills = skillsData as Skill[];
export const topics = topicsData as Topic[];
export const jobs = jobsData as Job[];
export const projects = projectsData as Project[];
export const education = educationData as Education[];

export const skillGroups: SkillGroup[] = ["ai", "backend", "frontend", "mobile", "infra", "architecture"];

const skillById = new Map(skills.map((s) => [s.id, s]));
const jobById = new Map(jobs.map((j) => [j.id, j]));

export function getSkill(id: string): Skill {
  const skill = skillById.get(id);
  if (!skill) throw new Error(`Unknown skill "${id}". Add it to src/content/skills.json.`);
  return skill;
}

export function getJob(id: string): Job {
  const job = jobById.get(id);
  if (!job) throw new Error(`Unknown job "${id}". Add it to src/content/jobs.json.`);
  return job;
}

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const projectForJob = (jobId: string) => projects.find((p) => p.jobId === jobId);
export const jobsUsing = (skillId: string) => jobs.filter((j) => j.skills.includes(skillId));

/** "2025-08" vira "ago. de 2025"; um ano sozinho ("2026") fica como está. */
export function formatDate(value: string, locale: Locale) {
  const [year, month] = value.split("-");
  if (!month) return year;
  return new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(Number(year), Number(month) - 1, 1)));
}
