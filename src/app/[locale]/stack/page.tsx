import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Page } from "@/components/page";
import { Reveal } from "@/components/reveal";
import { jobsUsing, skillGroups, skills } from "@/lib/content";
import { pageLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";
import { jobUrl } from "@/lib/routes";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "Stack" });
  return pageMetadata(locale, "/stack", t("title"), t("intro"));
}

export default async function StackPage({ params }: Props) {
  const locale = await pageLocale(params);
  const t = await getTranslations("Stack");
  return (
    <Page section="stack" title={t("title")} intro={t("intro")}>
      <div className="space-y-16">
        {skillGroups.map((group) => (
          <Reveal as="section" key={group} id={group} className="grid gap-x-10 gap-y-4 border-t-2 border-ink pt-6 lg:grid-cols-[16rem_1fr]">
            <h2 className="display text-2xl">{t(group)}</h2>
            <dl>
              {skills
                .filter((skill) => skill.group === group)
                .map((skill) => (
                  <div key={skill.id} id={skill.id} className="anchor grid gap-x-8 border-b border-line-soft py-2.5 first:pt-0 last:border-0 sm:grid-cols-[13rem_1fr]">
                    <dt className="text-lg font-bold">{skill.name[locale]}</dt>
                    <dd className="flex flex-wrap gap-x-5 gap-y-1">
                      {jobsUsing(skill.id).map((job) => (
                        <Link key={job.id} href={jobUrl(job.id, locale)} className="link inline-block py-0.5">
                          {job.shortName}
                        </Link>
                      ))}
                    </dd>
                  </div>
                ))}
            </dl>
          </Reveal>
        ))}
      </div>
    </Page>
  );
}
