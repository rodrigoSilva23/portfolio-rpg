"use client";

import { AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "@/i18n/navigation";

// Os dois carregam todo o conteúdo do portfólio, então ficam fora do JavaScript inicial.
const loadPalette = () => import("./command-palette");
const CommandPalette = dynamic(() => loadPalette().then((module) => module.CommandPalette), { ssr: false });
const loadRecruiter = () => import("./recruiter-card");
const RecruiterCard = dynamic(() => loadRecruiter().then((module) => module.RecruiterCard), { ssr: false });

type ModalId = "assistant" | "recruiter";
const OpenContext = createContext<(modal: ModalId) => void>(() => {});
/** Abre o assistente (Ctrl+K) ou o resumo para recrutadores. */
export const useOpenModal = () => useContext(OpenContext);

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { slug } = useParams<{ slug?: string }>();
  const [open, setOpen] = useState<ModalId | null>(null);
  const close = () => setOpen(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => (value === "assistant" ? null : "assistant"));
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

  // Adianta os dois quando a página já está pronta, para abrir sem espera.
  useEffect(() => {
    const timer = setTimeout(() => {
      loadPalette();
      loadRecruiter();
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <OpenContext value={setOpen}>
      {children}
      {/* Um de cada vez: o que sai devolve o foco antes de o outro abrir. */}
      <AnimatePresence mode="wait">
        {open === "assistant" && <CommandPalette key="assistant" onClose={close} />}
        {open === "recruiter" && <RecruiterCard key="recruiter" onClose={close} />}
      </AnimatePresence>
    </OpenContext>
  );
}
