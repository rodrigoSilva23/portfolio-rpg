import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Page } from "@/components/page";
import { Reveal } from "@/components/reveal";
import { BossSprite, isItem, Item, Scene } from "@/components/sprite";
import { regionWithBoss } from "@/game/regions";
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
  const journey = await getTranslations("Journey");
  return (
    <Page section="stack" title={t("title")} intro={t("intro")}>
      <div className="space-y-16">
        {skillGroups.map((group) => (
          <Reveal as="section" key={group} id={group}>
            <h2 className="display flex items-center gap-4 text-4xl">
              <Item id={group} className="[--s:1.5]" />
              {t(group)}
            </h2>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {skills
                .filter((skill) => skill.group === group)
                .map((skill) => {
                  const home = regionWithBoss(skill.id);
                  return (
                    <li key={skill.id} id={skill.id} className="anchor panel flex flex-col">
                      {home ? (
                        <Scene place={home.id} className="grid h-40 place-items-end justify-center">
                          <BossSprite skill={skill.id} />
                        </Scene>
                      ) : (
                        <div className="slot grid h-40 place-items-center">{isItem(skill.id) && <Item id={skill.id} className="[--s:3]" />}</div>
                      )}
                      <div className="flex-1 border-t-4 border-(--frame) px-4 py-4">
                        <h3 className="display text-3xl">{skill.name[locale]}</h3>
                        {home && <p className="label mt-1 text-xl text-muted">{journey("boss", { boss: home.boss.title[locale] })}</p>}
                        <ul className="label mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xl">
                          {jobsUsing(skill.id).map((job) => (
                            <li key={job.id}>
                              <Link href={jobUrl(job.id, locale)} className="link inline-block py-0.5">{job.shortName}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </Reveal>
        ))}
      </div>
    </Page>
  );
}
