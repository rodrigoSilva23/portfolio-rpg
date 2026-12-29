import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Page, SkillLinks } from "@/components/page";
import { Period } from "@/components/period";
import { Reveal } from "@/components/reveal";
import { BossSprite, Scene } from "@/components/sprite";
import { SynapseLine } from "@/components/synapse-line";
import { regionFor } from "@/game/regions";
import { education, jobs, projectForJob } from "@/lib/content";
import { chapterFor } from "@/lib/story";
import { pageLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";
import { projectUrl } from "@/lib/routes";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "Experience" });
  return pageMetadata(locale, "/experiencia", t("title"), t("intro"));
}

export default async function ExperiencePage({ params }: Props) {
  const locale = await pageLocale(params);
  const t = await getTranslations("Experience");
  const journey = await getTranslations("Journey");
  return (
    <Page section="experience" title={t("title")} intro={t("intro")}>
      <SynapseLine>
        <ol className="space-y-12">
          {jobs.map((job) => {
            const project = projectForJob(job.id);
            const { number, boss, name } = regionFor(job.id);
            return (
              <Reveal as="li" key={job.id} id={job.id} className="anchor group relative pl-14 sm:pl-20">
                <span
                  aria-hidden="true"
                  className="label absolute top-32 left-2 grid size-7 place-items-center bg-[#ffe08a] text-[#160b28] shadow-[0_0_0_3px_#160b28,inset_0_-4px_0_#00000040] group-data-target:bg-[#6ee07a]"
                >
                  {number}
                </span>
                <article className="panel">
                  <Scene place={job.id} className="flex h-60 items-end sm:h-44 justify-end px-3 pb-2 sm:px-8">
                    <p className="label absolute! top-3 left-3 z-10 bg-[#160b28] px-2.5 py-1 text-white">
                      <span className="block">{journey("region", { number, name: job.shortName })}</span>
                      <span className="block text-[#ffe08a]">{journey("boss", { boss: name[locale] })}</span>
                    </p>
                    <BossSprite skill={boss.skill} />
                  </Scene>
                  <div className="border-t-4 border-(--frame) px-5 py-6 sm:px-8 sm:py-8">
                    <p className="label text-muted">
                      <Period start={job.start} end={job.end} />
                    </p>
                    <h2 className="display mt-1 text-4xl">{job.company}</h2>
                    <p className="label mt-2">{job.role[locale]}</p>
                    <p className="mt-4 max-w-[60ch] text-lg text-pretty text-muted">{chapterFor(job.id)?.text[locale]}</p>
                    <ul className="mt-4 max-w-[65ch] list-[square] space-y-2 pl-5 marker:text-signal">
                      {job.highlights.map((item) => (
                        <li key={item.pt}>{item[locale]}</li>
                      ))}
                    </ul>
                    <div className="mt-6">
                      <SkillLinks ids={job.skills} />
                    </div>
                    {project && (
                      <p className="mt-7">
                        <Link href={projectUrl(project.slug, locale)} className="pixel-btn text-2xl leading-tight">
                          {t("seeProject", { title: project.title[locale] })}
                        </Link>
                      </p>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ol>
      </SynapseLine>
      <section id="formacao" className="mt-20">
        <h2 className="display text-4xl">{t("education")}</h2>
        <ul className="mt-6 grid gap-4">
          {education.map((item) => (
            <li key={item.title.pt} className="panel px-5 py-5 sm:px-8">
              <p className="label text-muted">
                <Period start={item.start} end={item.end} />
              </p>
              <h3 className="display mt-1 text-3xl">{item.title[locale]}</h3>
              <p className="mt-2">{item.school}</p>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
