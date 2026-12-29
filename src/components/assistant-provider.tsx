"use client";

import { AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "@/i18n/navigation";

// O assistente carrega todo o conteúdo do portfólio, então fica fora do JavaScript inicial.
const loadPalette = () => import("./command-palette");
const CommandPalette = dynamic(() => loadPalette().then((module) => module.CommandPalette), { ssr: false });

const OpenContext = createContext<() => void>(() => {});
/** Abre o assistente (Ctrl+K). */
export const useOpenAssistant = () => useContext(OpenContext);

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { slug } = useParams<{ slug?: string }>();
  const [open, setOpen] = useState(false);
  const [show] = useState(() => () => setOpen(true));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Marca o item apontado pela URL (/stack#laravel), já que o Next não atualiza :target.
  useEffect(() => {
    const mark = () => {
      document.querySelector("[data-target]")?.removeAttribute("data-target");
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) document.getElementById(id)?.setAttribute("data-target", "");
    };
    mark();
    const { navigation } = window as { navigation?: EventTarget };
    navigation?.addEventListener("currententrychange", mark);
    return () => navigation?.removeEventListener("currententrychange", mark);
  }, [pathname, slug]);

  // Adianta o assistente quando a página já está pronta, para abrir sem espera.
  useEffect(() => {
    const timer = setTimeout(loadPalette, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <OpenContext value={show}>
      {children}
      <AnimatePresence>{open && <CommandPalette key="palette" onClose={() => setOpen(false)} />}</AnimatePresence>
    </OpenContext>
  );
}
