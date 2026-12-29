import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { HeroSprite, Scene } from "@/components/sprite";
import { homeUrl } from "@/lib/routes";

export default function NotFound() {
  const t = useTranslations("NotFound");
  const locale = useLocale();
  return (
    <main id="conteudo">
      <Scene place="tech-system" className="grid min-h-[calc(100dvh-5.75rem)] content-center justify-items-center gap-10 px-6 [--horizon:62%] [--zoom:2] lg:min-h-[calc(100dvh-4.5rem)]">
        <div className="pixel-box max-w-xl px-6 py-7 text-center">
          <h1 className="display text-5xl text-[#ffe08a]">{t("title")}</h1>
          <p className="mt-4">{t("body")}</p>
          <Link href={homeUrl(locale)} className="pixel-btn mt-7 text-2xl">
            {t("back")}
          </Link>
        </div>
        <HeroSprite className="[--s:3]" />
      </Scene>
    </main>
  );
}
