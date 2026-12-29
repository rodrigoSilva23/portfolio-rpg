import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ViewTransition } from "react";
import { regionFor } from "@/game/regions";
import { getSkill } from "@/lib/content";
import { homeUrl, sectionUrl, skillUrl, type SectionId } from "@/lib/routes";
import { Footer } from "./footer";
import { BossSprite, HeroSprite, Item, Scene } from "./sprite";

/** Terra do mapa que serve de cenário para cada seção. */
const land: Record<SectionId, string> = {
  projects: "ufba",
  stack: "smartwork",
  experience: "green-servicos",
  contact: "aquarela",
};

type PageProps = {
  section: SectionId;
  title: string;
  intro: string;
  /** Informe quando a página é filha da seção: o cenário passa a ser o do trabalho, com o boss dele. */
  project?: { slug: string; jobId: string };
  children: React.ReactNode;
};

export function Page({ section, title, intro, project, children }: PageProps) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const heading = <h1 className="display w-fit text-[clamp(2.75rem,5.5vw,4.25rem)] text-[#ffe08a]">{title}</h1>;
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div className="flex min-h-[calc(100dvh-4.5rem)] flex-col">
        <main id="conteudo" className="w-full flex-1 pb-24">
          <Scene place={project?.jobId ?? land[section]} className="border-b-4 border-[#160b28] bg-[#160b28] [--horizon:calc(100%-7rem)] [--zoom:2]">
            <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 pt-8 pb-5 lg:min-h-96 lg:flex-row-reverse lg:items-end lg:gap-10 lg:px-8 lg:pb-8">
              {project && <BossSprite skill={regionFor(project.jobId).boss.skill} className="hidden lg:block lg:[--s:1.5] xl:[--s:2]" />}
              <div data-theme="dark" className="pixel-box min-w-0 flex-1 px-5 py-5 sm:px-8 sm:py-7 lg:mb-6">
                <nav aria-label={t("breadcrumb")}>
                  <ol className="label flex flex-wrap gap-x-2 text-[#d9b3ff] [&>li+li]:before:mr-2 [&>li+li]:before:content-['>'/'']">
                    <li>
                      <Link href={homeUrl(locale)} className="link inline-block py-1">{t("home")}</Link>
                    </li>
                    <li>
                      {project ? (
                        <Link href={sectionUrl(section, locale)} className="link inline-block py-1">{t(section)}</Link>
                      ) : (
                        <span aria-current="page" className="inline-block py-1">{t(section)}</span>
                      )}
                    </li>
                    {project && (
                      <li>
                        <span aria-current="page" className="inline-block py-1">{title}</span>
                      </li>
                    )}
                  </ol>
                </nav>
                <div className="mt-2 flex items-start gap-6">
                  <div className="min-w-0 flex-1">
                    {project ? <ProjectTitle slug={project.slug}>{heading}</ProjectTitle> : heading}
                    <p className="mt-3 max-w-[60ch] text-lg leading-normal text-pretty">{intro}</p>
                  </div>
                  {!project && <Item id={section} className="hidden [--s:3] sm:block" />}
                </div>
              </div>
              <div className="flex items-end justify-between">
                <HeroSprite className="[--s:2] lg:[--s:3]" />
                {project && <BossSprite skill={regionFor(project.jobId).boss.skill} className="lg:hidden" />}
              </div>
            </div>
          </Scene>
          <div className="mx-auto mt-14 max-w-6xl px-5 lg:mt-18 lg:px-8">{children}</div>
        </main>
        <Footer />
      </div>
    </ViewTransition>
  );
}

/** O título do projeto viaja da lista até a página dele, e de volta. */
export function ProjectTitle({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={`project-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

/** Tecnologias como etiquetas do inventário. */
export function SkillLinks({ ids }: { ids: string[] }) {
  const locale = useLocale();
  return (
    <ul className="flex flex-wrap content-start gap-2">
      {ids.map((id) => (
        <li key={id}>
          <Link href={skillUrl(id, locale)} className="label block bg-line-soft px-2.5 py-1 text-xl hover:bg-signal hover:text-on-signal">
            {getSkill(id).name[locale]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
