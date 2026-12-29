"use client";

import { useTranslations } from "next-intl";
import { useOpenAssistant } from "./assistant-provider";

export function AskBar() {
  const t = useTranslations("Ask");
  const openPalette = useOpenAssistant();
  return (
    <button
      type="button"
      onClick={openPalette}
      className="press flex w-full items-center justify-between gap-4 border-2 border-ink bg-surface px-5 py-3 text-left hover:border-signal hover:shadow-glow"
    >
      <span>{t("open")}</span>
      <kbd className="hidden shrink-0 font-sans text-sm text-muted lg:inline">Ctrl K</kbd>
    </button>
  );
}
