"use client";

import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const t = useTranslations("Contact");
  const [state, setState] = useState<"copy" | "copied" | "copyFailed">("copy");
  const label = state === "copied" ? "copied" : "copy";

  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("copy"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <div>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setState("copied");
          } catch {
            setState("copyFailed");
          }
        }}
        className="pixel-btn text-2xl"
      >
        {/* Os dois textos ocupam a mesma célula, então o botão não muda de largura. */}
        <span className="grid overflow-hidden text-center *:[grid-area:1/1]">
          <span aria-hidden="true" className="invisible">{t("copy")}</span>
          <span aria-hidden="true" className="invisible">{t("copied")}</span>
          <AnimatePresence initial={false}>
            <m.span key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
              {t(label)}
            </m.span>
          </AnimatePresence>
        </span>
      </button>
      <p role="status" className={state === "copyFailed" ? "mt-3" : "sr-only"}>
        {state !== "copy" && t(state)}
      </p>
    </div>
  );
}
