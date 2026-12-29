import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { profile } from "./content";

type Href = Parameters<typeof getPathname>[0]["href"];

/** Título, descrição e versões da página em cada idioma. */
export function pageMetadata(locale: Locale, href: Href, title: string, description: string): Metadata {
  const url = getPathname({ locale, href });
  const pt = getPathname({ locale: "pt", href });
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { pt, en: getPathname({ locale: "en", href }), "x-default": pt },
    },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: profile.name,
      locale: locale === "pt" ? "pt_BR" : "en_US",
      // Definir openGraph na página descarta a imagem herdada do layout, então ela é repetida aqui.
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: profile.name }],
    },
  };
}
