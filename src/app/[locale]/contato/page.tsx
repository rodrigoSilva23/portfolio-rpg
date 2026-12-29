import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CopyEmail } from "@/components/copy-email";
import { Page } from "@/components/page";
import { profile } from "@/lib/content";
import { pageLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "Contact" });
  return pageMetadata(locale, "/contato", t("title"), t("intro"));
}

export default async function ContactPage({ params }: Props) {
  await pageLocale(params);
  const t = await getTranslations("Contact");
  return (
    <Page section="contact" title={t("title")} intro={t("intro")}>
      <a href={`mailto:${profile.email}`} className="link inline-block max-w-full text-[clamp(1.2rem,4.2vw,2.75rem)] font-bold break-words">
        {profile.email}
      </a>
      <div className="mt-6">
        <CopyEmail email={profile.email} />
      </div>
      <dl className="mt-14 max-w-2xl border-t-2 border-ink">
        {profile.links.map((link) => (
          <div key={link.url} className="grid gap-x-8 items-baseline border-b border-line-soft py-3 sm:grid-cols-[10rem_1fr]">
            <dt className="font-bold">{link.label}</dt>
            <dd>
              <a href={link.url} rel="me noopener" target="_blank" className="link inline-block py-1">{link.handle}</a>
            </dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}
