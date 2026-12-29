import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Header } from "@/components/header";
import { AssistantProvider } from "@/components/assistant-provider";
import { MotionProvider } from "@/components/motion-provider";
import { routing } from "@/i18n/routing";
import { profile } from "@/lib/content";
import { pageLocale } from "@/lib/locale";
import { pixelFont } from "@/game/font";
import { archivo } from "../fonts";
import "../globals.css";

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f3ff" },
    { media: "(prefers-color-scheme: dark)", color: "#110720" },
  ],
};

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  return {
    metadataBase: new URL(profile.siteUrl),
    title: { default: t("title"), template: `%s | ${profile.name}` },
    description: t("description"),
    twitter: { card: "summary_large_image" },
  };
}

// Aplica o tema antes da primeira pintura, para a página não piscar.
const themeScript = `(()=>{let t;try{t=localStorage.getItem("theme")}catch{}
document.documentElement.dataset.theme=t==="dark"||t==="light"?t:matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"})()`;

export default async function LocaleLayout({ children, params }: Props) {
  const locale = await pageLocale(params);
  return (
    <html lang={locale === "pt" ? "pt-BR" : "en"} className={`${archivo.variable} ${pixelFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <NextIntlClientProvider>
          <MotionProvider>
            <AssistantProvider>
              <Header />
              {children}
            </AssistantProvider>
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
