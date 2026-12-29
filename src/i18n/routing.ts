import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["pt", "en"],
  defaultLocale: "pt",
  localePrefix: "as-needed",
  pathnames: {
    "/": "/",
    "/projetos": { en: "/projects" },
    "/projetos/[slug]": { en: "/projects/[slug]" },
    "/stack": "/stack",
    "/experiencia": { en: "/experience" },
    "/contato": { en: "/contact" },
  },
});

export type Locale = (typeof routing.locales)[number];
