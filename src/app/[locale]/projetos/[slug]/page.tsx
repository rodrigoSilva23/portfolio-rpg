import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Page, SkillLinks } from "@/components/page";
import { Period } from "@/components/period";
import { Reveal } from "@/components/reveal";
import { getJob, getProject, getSkill, projects } from "@/lib/content";
import { pageLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";
import { jobUrl, projectUrl, sectionUrl } from "@/lib/routes";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return pageMetadata(locale, { pathname: "/projetos/[slug]", params: { slug } }, project.title[locale], project.summary[locale]);
}

export default async function ProjectPage({ params }: Props) {
  const locale = await pageLocale(params);
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const t = await getTranslations("Projects");
  const job = getJob(project.jobId);

  const related = projects
    .filter((other) => other.slug !== project.slug)
    .map((other) => ({ other, shared: getJob(other.jobId).skills.filter((id) => job.skills.includes(id)) }))
    .filter(({ shared }) => shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length)
    .slice(0, 3);
  const list = new Intl.ListFormat(locale === "pt" ? "pt-BR" : "en-US");

  return (
    <Page section="projects" title={project.title[locale]} intro={project.summary[locale]} project={project}>
      <section>
        <h2 className="display text-4xl">{t("flow")}</h2>
        <ol className="mt-8 lg:flex">
          {project.flow.map((part, index) => (
            <Reveal as="li" key={part.name.pt} delay={index * 0.08} className="relative flex-1 pt-1 pb-10 pl-16 last:pb-2 lg:pt-16 lg:pr-6 lg:pb-0 lg:pl-0 lg:last:pb-0">
              {/* A estrada desce no celular e segue para a direita em telas largas. */}
              <span aria-hidden="true" className="road absolute inset-y-0 left-0 w-11 lg:hidden" />
              <span aria-hidden="true" className="road-flat absolute inset-x-0 top-0 hidden h-11 lg:block" />
              <span aria-hidden="true" className="label absolute top-2 left-2 grid size-7 place-items-center bg-[#ffe08a] text-[#160b28] shadow-[0_0_0_3px_#160b28,inset_0_-4px_0_#00000040]">
                {index + 1}
              </span>
              <p className="display text-3xl">{part.name[locale]}</p>
              <p className="mt-1 text-muted">{part.does[locale]}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <div className="mt-16 grid gap-14 lg:grid-cols-[1fr_20rem] lg:gap-20">
        <section>
          <h2 className="display text-4xl">{t("did")}</h2>
          <p className="mt-3 text-muted">
            <Link href={jobUrl(job.id, locale)} className="label link inline-block py-0.5 text-ink">
              {job.role[locale]}, {job.shortName}
            </Link>
            <br />
            <Period start={job.start} end={job.end} />
          </p>
          <ul className="mt-6 max-w-[65ch] list-[square] space-y-3 pl-5 marker:text-signal">
            {job.highlights.map((item) => (
              <li key={item.pt}>{item[locale]}</li>
            ))}
          </ul>
          {project.links.length > 0 && (
            <p className="mt-6 flex gap-5">
              {project.links.map((link) => (
                <a key={link.url} href={link.url} className="link inline-block py-1">{link.label}</a>
              ))}
            </p>
          )}
        </section>
        <section>
          <h2 className="display text-4xl">{t("tech")}</h2>
          <div className="mt-5">
            <SkillLinks ids={job.skills} />
          </div>
        </section>
      </div>

      {related.length > 0 && (
        <Reveal as="section" className="mt-16">
          <h2 className="display text-4xl">{t("related")}</h2>
          <ul className="mt-6 grid gap-6 lg:grid-cols-3">
            {related.map(({ other, shared }) => (
              <li key={other.slug} className="panel px-5 py-5">
                <Link href={projectUrl(other.slug, locale)} className="display link inline-block py-0.5 text-3xl">
                  {other.title[locale]}
                </Link>
                <p className="mt-1 text-muted">
                  {t("shared", { skills: list.format(shared.map((id) => getSkill(id).name[locale])) })}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
      <p className="mt-14">
        <Link href={sectionUrl("projects", locale)} className="pixel-btn text-2xl">
          {t("all")}
        </Link>
      </p>
    </Page>
  );
}
