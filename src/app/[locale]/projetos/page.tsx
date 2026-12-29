import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Page, ProjectTitle, SkillLinks } from "@/components/page";
import { Reveal } from "@/components/reveal";
import { BossSprite, Scene } from "@/components/sprite";
import { regionFor } from "@/game/regions";
import { getJob, projects } from "@/lib/content";
import { pageLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";
import { projectUrl } from "@/lib/routes";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "Projects" });
  return pageMetadata(locale, "/projetos", t("title"), t("intro"));
}

export default async function ProjectsPage({ params }: Props) {
  const locale = await pageLocale(params);
  const t = await getTranslations("Projects");
  return (
    <Page section="projects" title={t("title")} intro={t("intro")}>
      <ul className="grid gap-6">
        {projects.map((project) => {
          const { boss } = regionFor(project.jobId);
          return (
            <Reveal as="li" key={project.slug} className="group panel relative grid transition-transform duration-200 hover:-translate-y-1 hover:[--frame:var(--signal)] md:grid-cols-[18rem_1fr]">
              <Scene place={project.jobId} className="grid min-h-44 place-items-end justify-center border-(--frame) pb-3 max-md:border-b-4 md:border-r-4 [--horizon:calc(100%-3.5rem)]">
                <BossSprite skill={boss.skill} />
              </Scene>
              <div className="px-5 py-6 sm:px-8">
                <h2 className="display text-4xl">
                  {/* O link cobre o cartão inteiro; as tecnologias ficam acima dele. */}
                  <Link href={projectUrl(project.slug, locale)} className="after:absolute after:inset-0">
                    <ProjectTitle slug={project.slug}>
                      <span className="link inline-block">{project.title[locale]}</span>
                    </ProjectTitle>
                  </Link>
                </h2>
                <p className="mt-3 max-w-[60ch]">{project.summary[locale]}</p>
                <div className="relative z-10 mt-5 w-fit">
                  <SkillLinks ids={getJob(project.jobId).skills} />
                </div>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </Page>
  );
}
