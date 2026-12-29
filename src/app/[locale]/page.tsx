import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { AskBar } from "@/components/ask-bar";
import { Journey } from "@/components/game/journey";
import { Footer } from "@/components/footer";
import { Reveal } from "@/components/reveal";
import { HeroSprite, Item, Scene } from "@/components/sprite";
import { jobs, profile, projects, skillGroups, skills } from "@/lib/content";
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
          <div className="pixel-type font-pixel">
            <Journey />
          </div>
          <section aria-label={journey("summary")}>
            <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-5 pt-14 pb-20 lg:grid-cols-[23rem_minmax(0,1fr)] lg:px-8">
              {/* Ficha do personagem */}
              <div className="self-start lg:sticky lg:top-24">
                <div className="panel">
                  <Scene place="smartwork" className="grid h-52 place-items-end justify-center pb-3 [--horizon:80%]">
                    <HeroSprite className="[--s:3]" />
                  </Scene>
                  <div className="border-t-4 border-(--frame) px-5 py-6">
                    <h1 className="display text-5xl">{profile.name}</h1>
                    <p className="label mt-3 text-muted">
                      {profile.role[locale]}, {profile.city}
                    </p>
                    <p className="mt-4">{profile.summary[locale]}</p>
                  </div>
                </div>
                <div className="mt-6">
                  <AskBar />
                </div>
              </div>
              <ul className="grid grid-cols-[minmax(0,1fr)] content-start gap-6 sm:grid-cols-2">
                {branches.map((branch) => (
                  <Reveal as="li" key={branch.id} className="panel px-5 py-5">
                    <h2 className="display text-4xl">
                      <Link href={sectionUrl(branch.id, locale)} className="flex items-center gap-3 hover:text-signal">
                        <Item id={branch.id} className="[--s:1.5]" />
                        {nav(branch.id)}
                      </Link>
                    </h2>
                    <ul className="label mt-3">
                      {branch.items.map((item) => (
                        <li key={item.url}>
                          <Link href={item.url} className="menu-item block py-1.5 pl-5 wrap-anywhere hover:text-signal">{item.label}</Link>
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </ViewTransition>
  );
}
