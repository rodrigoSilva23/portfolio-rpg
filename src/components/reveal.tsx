"use client";

import * as m from "framer-motion/m";
import { useLayoutEffect, useRef, useState } from "react";

const variants = {
  hidden: { opacity: 0, y: 16, transition: { duration: 0 } },
  visible: { opacity: 1, y: 0 },
};

type Props = {
  children: React.ReactNode;
  as?: "div" | "li" | "section";
  id?: string;
  className?: string;
  /** Atraso em segundos, para itens lado a lado. */
  delay?: number;
};

/**
 * Surge ao entrar na tela. O HTML sai do servidor visível: só o que está abaixo
 * da dobra é escondido, e apenas quando há JavaScript para mostrá-lo depois.
 */
export function Reveal({ children, as = "div", id, className, delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);

  useLayoutEffect(() => {
    if (ref.current && ref.current.getBoundingClientRect().top > window.innerHeight) setArmed(true);
  }, []);

  const Tag = m[as] as typeof m.div;
  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      data-reveal=""
      variants={variants}
      initial={false}
      animate={armed ? "hidden" : "visible"}
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </Tag>
  );
}
