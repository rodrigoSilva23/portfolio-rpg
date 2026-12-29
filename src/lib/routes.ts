import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export const sectionPath = {
  projects: "/projetos",
  stack: "/stack",
  experience: "/experiencia",
  contact: "/contato",
} as const;
export type SectionId = keyof typeof sectionPath;
export const sections = Object.keys(sectionPath) as SectionId[];

export const homeUrl = (locale: Locale) => getPathname({ locale, href: "/" });
export const sectionUrl = (section: SectionId, locale: Locale) => getPathname({ locale, href: sectionPath[section] });
export const projectUrl = (slug: string, locale: Locale) => getPathname({ locale, href: { pathname: "/projetos/[slug]", params: { slug } } });
export const jobUrl = (id: string, locale: Locale) => `${sectionUrl("experience", locale)}#${id}`;
export const skillUrl = (id: string, locale: Locale) => `${sectionUrl("stack", locale)}#${id}`;
