import type { MetadataRoute } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { profile, projects } from "@/lib/content";
import { homeUrl, projectUrl, sections, sectionUrl } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: ((locale: Locale) => string)[] = [
    homeUrl,
    ...sections.map((id) => (locale: Locale) => sectionUrl(id, locale)),
    ...projects.map(({ slug }) => (locale: Locale) => projectUrl(slug, locale)),
  ];
  const absolute = (path: string) => new URL(path, profile.siteUrl).toString();
  return pages.flatMap((page) =>
    routing.locales.map((locale) => ({
      url: absolute(page(locale)),
      alternates: { languages: { pt: absolute(page("pt")), en: absolute(page("en")) } },
    })),
  );
}
