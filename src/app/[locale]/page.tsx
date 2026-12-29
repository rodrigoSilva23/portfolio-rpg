import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { AskBar } from "@/components/ask-bar";
import { Journey } from "@/components/game/journey";
import { Footer } from "@/components/footer";
import { Glyph } from "@/components/glyph";
import { Reveal } from "@/components/reveal";
import { SynapseLine } from "@/components/synapse-line";
import { jobs, profile, projects, skillGroups, skills } from "@/lib/content";
import { pixelFont } from "@/game/font";
import { pageLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/metadata";
import { jobUrl, projectUrl, sectionUrl, type SectionId } from "@/lib/routes";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  return { ...pageMetadata(locale, "/", t("title"), t("description")), title: { absolute: t("title") } };
}

export default async function HomePage({ params }: Props) {
  const locale = await pageLocale(params);
  const nav = await getTranslations("Nav");
  const stack = await getTranslations("Stack");
  const journey = await getTranslations("Journey");

  const branches: { id: SectionId; items: { label: string; url: string }[] }[] = [
    { id: "projects", items: projects.map((p) => ({ label: p.title[locale], url: projectUrl(p.slug, locale) })) },
    { id: "stack", items: skillGroups.map((g) => ({ label: stack(g), url: `${sectionUrl("stack", locale)}#${g}` })) },
    { id: "experience", items: jobs.map((j) => ({ label: j.shortName, url: jobUrl(j.id, locale) })) },
    { id: "contact", items: [{ label: profile.email, url: `mailto:${profile.email}` }, ...profile.links.map((l) => ({ label: l.label, url: l.url }))] },
  ];

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role[locale],
    description: profile.summary[locale],
    url: profile.siteUrl,
    sameAs: profile.links.map((link) => link.url),
    knowsAbout: skills.map((skill) => skill.name[locale]),
  };

  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>
        <main id="conteudo">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
          <div className={`pixel-type ${pixelFont.className}`}>
            <Journey />
          </div>
          <section aria-label={journey("summary")}>
            <div className="mx-auto max-w-6xl gap-14 px-5 pt-14 pb-20 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:pt-12 lg:px-8">
              <div className="self-start md:sticky md:top-36">
                <h1 className="display text-[clamp(2.25rem,11vw,4rem)] md:text-[clamp(2.25rem,5.2vw,4rem)]">{profile.name}</h1>
                <p className="mt-3 text-lg text-muted">
                  {profile.role[locale]}, {profile.city}
                </p>
                <p className="mt-5 mb-8 max-w-[60ch]">{profile.summary[locale]}</p>
                <AskBar />
              </div>
              <div className="mt-12 md:mt-0">
                <SynapseLine>
                  <ul className="space-y-12">
                    {branches.map((branch) => (
                      <Reveal as="li" key={branch.id} className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-5">
                        <Glyph section={branch.id} className="size-11" />
                        <div>
                          <h2 className="display text-2xl leading-[2.75rem]">
                            <Link href={sectionUrl(branch.id, locale)} className="block hover:text-signal">{nav(branch.id)}</Link>
                          </h2>
                          <ul className="mt-1">
                            {branch.items.map((item) => (
                              <li key={item.url} className="group relative">
                                <span aria-hidden="true" className="absolute top-1/2 -left-[3.0625rem] size-2.5 -translate-y-1/2 rotate-45 border-2 border-ink bg-bg transition-transform duration-200 ease-out-soft group-hover:scale-140 group-hover:border-signal group-hover:bg-signal" />
                                <Link href={item.url} className="block py-2 break-words transition-transform duration-200 ease-out-soft group-hover:translate-x-1">{item.label}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </Reveal>
                    ))}
                  </ul>
                </SynapseLine>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </ViewTransition>
  );
}
