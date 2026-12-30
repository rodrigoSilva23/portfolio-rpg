"use client";

import { useTranslations } from "next-intl";
import { useOpenModal } from "./assistant-provider";

export function AskBar() {
  const t = useTranslations("Ask");
  const openModal = useOpenModal();
  return (
    <button
      type="button"
      onClick={() => openModal("assistant")}
      className="press panel label flex w-[calc(100%-8px)] items-center justify-between gap-4 px-4 py-3 text-left hover:[--frame:var(--signal)]"
    >
      <span>{t("open")}</span>
      <kbd className="hidden shrink-0 font-[inherit] text-xl text-muted lg:inline">Ctrl K</kbd>
    </button>
  );
}
