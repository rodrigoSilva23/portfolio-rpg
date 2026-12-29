"use client";

import * as m from "framer-motion/m";
import { useRouter } from "next/navigation";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ask, joinTerms } from "@/lib/assistant";
import { getJob, getSkill, projectForJob } from "@/lib/content";
import { jobUrl, projectUrl, sectionUrl, skillUrl } from "@/lib/routes";

type Option = { key: string; label: string; kind?: string; run: () => void; keepOpen?: boolean };

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Ask");
  const nav = useTranslations("Nav");
  const locale = useLocale();
  const suggestions = useMessages().Ask.suggestions as string[];
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const listId = useId();
  const [question, setQuestion] = useState("");
  const [active, setActive] = useState(0);

  // Layout effect: o dialog fecha antes de sair do DOM e devolve o foco a quem o abriu.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  // Mantém a opção ativa visível ao navegar pelas setas.
  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  const { reply, options } = useMemo((): { reply: string; options: Option[] } => {
    const examples = suggestions.map((text): Option => ({
      key: text,
      label: text,
      keepOpen: true,
      run: () => setQuestion(text),
    }));
    if (!question.trim()) return { reply: t("empty"), options: examples };

    const answer = ask(question);
    if (answer.kind === "none") return { reply: t("none"), options: examples };

    if (answer.kind === "section") {
      const label = answer.education ? t("education") : nav(answer.section);
      return {
        reply: t("section", { section: label }),
        options: [{ key: answer.section, label, kind: t("page"), run: () => router.push(sectionUrl(answer.section, locale)) }],
      };
    }

    const terms = joinTerms(answer.terms, locale);
    const options: Option[] = answer.jobIds.map((id) => {
      const job = getJob(id);
      const project = projectForJob(id);
      return project
        ? { key: id, label: project.title[locale], kind: t("project"), run: () => router.push(projectUrl(project.slug, locale)) }
        : { key: id, label: `${job.role[locale]}, ${job.shortName}`, kind: t("job"), run: () => router.push(jobUrl(id, locale)) };
    });
    for (const id of answer.skillIds) {
      options.push({ key: `skill-${id}`, label: getSkill(id).name[locale], kind: t("skill"), run: () => router.push(skillUrl(id, locale)) });
    }
    return { reply: t("found", { count: answer.jobIds.length, terms }), options };
  }, [question, suggestions, t, nav, locale, router]);

  const choose = (option: Option | undefined) => {
    if (!option) return;
    option.run();
    setActive(0);
    if (!option.keepOpen) onClose();
  };

  return (
    <dialog
      ref={dialog}
      aria-label={t("title")}
      // Em desenvolvimento o React monta duas vezes: ignora o fechamento de um dialog já reaberto.
      onClose={(event) => !event.currentTarget.open && onClose()}
      onCancel={(event) => {
        // Esc passa pelo React, para a saída ser animada.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-0 mx-auto mt-[12dvh] w-[min(40rem,calc(100vw-2rem))] max-w-none bg-transparent p-0 text-ink"
    >
      <m.div
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.1 } }}
        transition={{ duration: 0.16 }}
        className="panel [--frame:var(--signal)]"
      >
        <div className="flex items-stretch border-b-4 border-line-soft">
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={options[active] ? `${listId}-${active}` : undefined}
            aria-label={t("title")}
            placeholder={t("placeholder")}
            value={question}
            onChange={(event) => {
              setQuestion(event.target.value);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const step = event.key === "ArrowDown" ? 1 : -1;
                setActive((index) => (index + step + options.length) % options.length);
              } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                choose(options[active]);
              }
            }}
            className="min-w-0 flex-1 label bg-transparent px-5 py-4 outline-none placeholder:text-muted"
          />
          <button type="button" onClick={onClose} className="press label px-5 text-muted hover:text-ink">
            {t("close")}
          </button>
        </div>
        <p aria-live="polite" className="px-5 pt-4 pb-2">
          {reply}
        </p>
        <ul id={listId} role="listbox" aria-label={t("results")} className="relative max-h-[45dvh] overflow-y-auto pb-3">
          {options.map((option, index) => (
            <li
              key={option.key}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onPointerMove={() => setActive(index)}
              onClick={() => choose(option)}
              className="relative isolate flex cursor-pointer items-baseline justify-between gap-4 px-5 py-2.5 aria-selected:text-on-signal"
            >
              {index === active && (
                <m.span
                  layoutId="palette-active"
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-signal"
                  transition={{ type: "spring", stiffness: 700, damping: 48 }}
                />
              )}
              <span className="label">{option.label}</span>
              {option.kind && <span className="label shrink-0 text-lg">{option.kind}</span>}
            </li>
          ))}
        </ul>
      </m.div>
    </dialog>
  );
}
