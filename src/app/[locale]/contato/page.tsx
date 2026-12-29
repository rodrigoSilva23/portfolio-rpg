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
      <div className="panel px-5 py-8 sm:px-10 sm:py-10">
        <a href={`mailto:${profile.email}`} className="display link inline-block max-w-full text-[clamp(1.25rem,6vw,4rem)] break-words">
          {profile.email}
        </a>
        <div className="mt-8">
          <CopyEmail email={profile.email} />
        </div>
      </div>
      <dl className="mt-10 grid gap-6 sm:grid-cols-2">
        {profile.links.map((link) => (
          <div key={link.url} className="panel px-5 py-5 sm:px-8">
            <dt className="display text-3xl">{link.label}</dt>
            <dd>
              <a href={link.url} rel="me noopener" target="_blank" className="link inline-block py-1 break-all">{link.handle}</a>
            </dd>
          </div>
        ))}
      </dl>
    </Page>
  );
}
