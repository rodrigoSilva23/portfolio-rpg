import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ViewTransition } from "react";
import { getSkill } from "@/lib/content";
import { homeUrl, sectionUrl, skillUrl, type SectionId } from "@/lib/routes";
import { Footer } from "./footer";
import { Glyph } from "./glyph";

type PageProps = {
  section: SectionId;
  title: string;
  intro: string;
  /** Informe quando a página é filha da seção (um projeto): liga o título ao da lista na transição. */
  slug?: string;
  children: React.ReactNode;
};

export function Page({ section, title, intro, slug, children }: PageProps) {
  const t = useTranslations("Nav");
  const locale = useLocale();
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div className="flex min-h-[calc(100dvh-4.5rem)] flex-col">
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-5 pt-8 pb-24 lg:px-8 lg:pt-14">
          <nav aria-label={t("breadcrumb")}>
            <ol className="flex flex-wrap gap-x-2 text-base text-muted [&>li+li]:before:mr-2 [&>li+li]:before:content-['/'/'']">
              <li>
                <Link href={homeUrl(locale)} className="link inline-block py-1">{t("home")}</Link>
              </li>
              <li>
                {slug ? (
                  <Link href={sectionUrl(section, locale)} className="link inline-block py-1">{t(section)}</Link>
                ) : (
                  <span aria-current="page" className="inline-block py-1">{t(section)}</span>
                )}
              </li>
              {slug && (
                <li>
                  <span aria-current="page" className="inline-block py-1">{title}</span>
                </li>
              )}
            </ol>
          </nav>
          <div className="mt-7 grid gap-6 lg:grid-cols-[8.5rem_1fr] lg:gap-10">
            <Glyph section={section} className="size-20 lg:size-34" />
            <div>
              {slug ? <ProjectTitle slug={slug}><h1 className={heading}>{title}</h1></ProjectTitle> : <h1 className={heading}>{title}</h1>}
              <p className="mt-4 max-w-[60ch] text-xl leading-normal text-pretty text-muted">{intro}</p>
            </div>
          </div>
          <div className="mt-14 lg:mt-20">{children}</div>
        </main>
        <Footer />
      </div>
    </ViewTransition>
  );
}

const heading = "display w-fit text-[clamp(2rem,5vw,3.75rem)]";

/** O título do projeto viaja da lista até a página dele, e de volta. */
export function ProjectTitle({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={`project-${slug}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

/** Lista de tecnologias com o mesmo losango que marca as regiões e a linha do tempo. */
export function SkillLinks({ ids }: { ids: string[] }) {
  const locale = useLocale();
  return (
    <ul className="flex flex-wrap content-start gap-x-5 gap-y-0.5">
      {ids.map((id) => (
        <li key={id}>
          <Link href={skillUrl(id, locale)} className="group/skill flex items-center gap-2.5 py-0.5">
            <span
              aria-hidden="true"
              className="size-2.5 rotate-45 border-2 border-ink transition-transform duration-200 ease-out-soft group-hover/skill:scale-125 group-hover/skill:border-signal group-hover/skill:bg-signal"
            />
            {getSkill(id).name[locale]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
