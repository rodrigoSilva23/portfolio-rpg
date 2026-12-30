"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { education, formatDate, getSkill, jobs, profile, skillGroups } from "@/lib/content";
import { sectionUrl, skillUrl } from "@/lib/routes";
import { CopyEmail } from "./copy-email";
import { Modal } from "./modal";
import { Period } from "./period";
import { HeroSprite } from "./sprite";

const current = jobs.filter((job) => !job.end);
const since = jobs.map((job) => job.start).sort()[0];
const mainSkills = profile.mainSkills.map(getSkill);

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="label text-muted">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

/** Resumo para quem está contratando. Tudo vem de src/content. */
export function RecruiterCard({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Recruiter");
  const groups = useTranslations("Stack");
  const locale = useLocale();

  return (
    <Modal label={t("title")} onClose={onClose} className="my-auto w-[min(54rem,calc(100vw-1.5rem))]">
      <div className="flex max-h-[calc(100dvh-2.5rem)] flex-col">
        <div className="flex items-center justify-between border-b-4 border-line-soft pl-5 sm:pl-8">
          <p className="label text-muted">{t("title")}</p>
          <button type="button" onClick={onClose} className="press label px-5 py-3 text-muted hover:text-ink sm:px-8">
            {t("close")}
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto px-5 py-6 [scrollbar-width:thin] sm:px-8">
          <div className="flex items-center gap-5">
            <HeroSprite className="-my-3 [--s:2] max-sm:hidden" />
            <div className="min-w-0">
              <h2 className="display text-4xl sm:text-5xl">{profile.name}</h2>
              <p className="label mt-2">{profile.role[locale]}</p>
              <p className="label text-muted">{profile.city}</p>
              <a href={`mailto:${profile.email}`} className="link inline-block max-w-full break-words">
                {profile.email}
              </a>
            </div>
          </div>
          <p className="mt-5 text-pretty">{profile.summary[locale]}</p>

          <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {current.map((job) => (
              <Fact key={job.id} label={t("current")}>
                {job.role[locale]}, {job.shortName}
                <span className="block text-muted">
                  <Period start={job.start} end={job.end} />
                </span>
              </Fact>
            ))}
            <Fact label={t("experience")}>{t("since", { date: formatDate(since, locale), count: jobs.length })}</Fact>
          </dl>

          <h3 className="display mt-7 text-3xl">{t("skills")}</h3>
          <dl className="mt-3 space-y-2">
            {skillGroups.map((group) => {
              const list = mainSkills.filter((skill) => skill.group === group);
              return (
                list.length > 0 && (
                  <div key={group} className="gap-x-6 sm:grid sm:grid-cols-[13rem_1fr]">
                    <dt className="text-muted">{groups(group)}</dt>
                    <dd>
                      <ul className="flex flex-wrap gap-x-5">
                        {list.map((skill) => (
                          <li key={skill.id}>
                            <Link href={skillUrl(skill.id, locale)} onClick={onClose} className="link inline-block py-1 sm:py-0">
                              {skill.name[locale]}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                )
              );
            })}
          </dl>

          <h3 className="display mt-7 text-3xl">{t("education")}</h3>
          <ul className="mt-3 space-y-1">
            {education.map((item) => (
              <li key={item.title.pt}>
                {item.title[locale]}, <span className="text-muted">{item.school}</span>
              </li>
            ))}
          </ul>

          <p className="label mt-6 flex flex-wrap gap-x-7">
            <Link href={sectionUrl("experience", locale)} onClick={onClose} className="link py-1.5">{t("resume")}</Link>
            <Link href={sectionUrl("projects", locale)} onClick={onClose} className="link py-1.5">{t("projects")}</Link>
          </p>
        </div>

        <div className="flex flex-wrap items-start gap-3 border-t-4 border-line-soft px-5 py-4 max-sm:[&_.pixel-btn]:px-2.5 max-sm:[&_.pixel-btn]:text-xl sm:gap-5 sm:px-8">
          <CopyEmail email={profile.email} />
          {profile.links.map((link) => (
            <a key={link.url} href={link.url} rel="me noopener" target="_blank" className="pixel-btn pixel-btn-ghost text-2xl">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </Modal>
  );
}
