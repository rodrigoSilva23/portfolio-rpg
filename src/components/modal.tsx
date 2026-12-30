"use client";

import * as m from "framer-motion/m";
import { useLayoutEffect, useRef } from "react";

type Props = { label: string; onClose: () => void; className?: string; children: React.ReactNode };

/** Janela sobre a página. Fecha com Esc, com clique fora ou por `onClose`; use dentro de <AnimatePresence>. */
export function Modal({ label, onClose, className = "", children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Layout effect: o dialog fecha antes de sair do DOM e devolve o foco a quem o abriu.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      // Em desenvolvimento o React monta duas vezes: ignora o fechamento de um dialog já reaberto.
      onClose={(event) => !event.currentTarget.open && onClose()}
      onCancel={(event) => {
        // Esc passa pelo React, para a saída ser animada.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`m-0 mx-auto max-h-none max-w-none bg-transparent p-0 text-ink ${className}`}
    >
      <m.div
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.1 } }}
        transition={{ duration: 0.16 }}
        className="panel [--frame:var(--signal)]"
      >
        {children}
      </m.div>
    </dialog>
  );
}
