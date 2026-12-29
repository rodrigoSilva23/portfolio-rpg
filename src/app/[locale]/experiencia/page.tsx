import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Page, SkillLinks } from "@/components/page";
import { Period } from "@/components/period";
import { Reveal } from "@/components/reveal";
import { SynapseLine } from "@/components/synapse-line";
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

const marker = "absolute top-1.5 left-3.5 size-4 rotate-45 border-2 border-ink bg-bg";

export default async function ExperiencePage({ params }: Props) {
  const locale = await pageLocale(params);
  const t = await getTranslations("Experience");
  return (
    <Page section="experience" title={t("title")} intro={t("intro")}>
      <SynapseLine walker>
        <ol className="space-y-16">
          {jobs.map((job) => {
            const project = projectForJob(job.id);
            return (
              <Reveal as="li" key={job.id} id={job.id} className="group relative grid gap-x-10 gap-y-2 pl-14 lg:grid-cols-[14.5rem_1fr]">
                <span aria-hidden="true" className={`${marker} transition-transform duration-300 group-data-target:scale-125 group-data-target:border-signal group-data-target:bg-signal`} />
                <p className="text-muted">
                  <Period start={job.start} end={job.end} />
                </p>
                <div>
                  <h2 className="text-2xl leading-tight font-bold">{job.company}</h2>
                  <p className="mt-1 text-lg">{job.role[locale]}</p>
                  <p className="mt-3 max-w-[60ch] text-lg text-pretty text-muted">{chapterFor(job.id)?.text[locale]}</p>
                  <ul className="mt-4 max-w-[65ch] list-disc space-y-2 pl-5 marker:text-signal">
                    {job.highlights.map((item) => (
                      <li key={item.pt}>{item[locale]}</li>
                    ))}
                  </ul>
                  <div className="mt-5">
                    <SkillLinks ids={job.skills} />
                  </div>
                  {project && (
                    <p className="mt-5">
                      <Link href={projectUrl(project.slug, locale)} className="link inline-block py-1 font-semibold">
                        {t("seeProject", { title: project.title[locale] })}
                      </Link>
                    </p>
                  )}
                </div>
              </Reveal>
            );
          })}
        </ol>
      </SynapseLine>
      <section id="formacao" className="mt-20 border-t-2 border-ink pt-8">
        <h2 className="display text-3xl">{t("education")}</h2>
        <ul className="mt-8 space-y-7">
          {education.map((item) => (
            <li key={item.title.pt} className="grid gap-x-10 gap-y-1 lg:grid-cols-[18rem_1fr]">
              <p className="text-muted">
                <Period start={item.start} end={item.end} />
              </p>
              <div>
                <h3 className="text-xl leading-snug font-bold">{item.title[locale]}</h3>
                <p>{item.school}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
