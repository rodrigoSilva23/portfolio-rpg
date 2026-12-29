import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { homeUrl } from "@/lib/routes";

export default function NotFound() {
  const t = useTranslations("NotFound");
  const locale = useLocale();
  return (
    <main id="conteudo" className="mx-auto max-w-6xl px-5 py-24 lg:px-8">
      <h1 className="display text-4xl">{t("title")}</h1>
      <p className="mt-4 text-lg text-muted">{t("body")}</p>
      <Link href={homeUrl(locale)} className="btn mt-8">
        {t("back")}
      </Link>
    </main>
  );
}
