import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Page, ProjectTitle, SkillLinks } from "@/components/page";
import { Reveal } from "@/components/reveal";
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
      <ul className="border-t-2 border-ink">
        {projects.map((project) => (
          <Reveal
            as="li"
            key={project.slug}
            className="group relative isolate grid gap-x-10 gap-y-4 border-b border-line-soft py-8 before:absolute before:inset-y-0 before:-inset-x-5 before:-z-10 before:bg-surface before:opacity-0 before:transition-opacity before:duration-200 after:absolute after:inset-y-0 after:-left-5 after:w-1 after:origin-top after:scale-y-0 after:bg-signal after:transition-transform after:duration-300 after:ease-out-soft hover:before:opacity-100 hover:after:scale-y-100 focus-within:after:scale-y-100 lg:grid-cols-[1fr_22rem]"
          >
            <div>
              <h2 className="display text-2xl lg:text-3xl">
                {/* O link cobre a linha inteira; as tecnologias ficam acima dele. */}
                <Link href={projectUrl(project.slug, locale)} className="after:absolute after:inset-0">
                  <ProjectTitle slug={project.slug}>
                    <span className="link inline-block">{project.title[locale]}</span>
                  </ProjectTitle>
                </Link>
              </h2>
              <p className="mt-3 max-w-[60ch]">{project.summary[locale]}</p>
            </div>
            <div className="relative z-10 self-start">
              <SkillLinks ids={getJob(project.jobId).skills} />
            </div>
          </Reveal>
        ))}
      </ul>
    </Page>
  );
}
