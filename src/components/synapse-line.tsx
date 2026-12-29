"use client";

import { useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { useEffect, useRef, useState } from "react";
import { drawHero, HERO } from "@/game/hero";
import type { Draw } from "@/game/pixels";
import { PixelCanvas } from "./game/pixel-canvas";

const still: Draw = (p, frame) => drawHero(p, frame, "idle");
const walk: Draw = (p, frame) => drawHero(p, frame, "walk");

/** Estrada do mapa ao lado do conteúdo: o protagonista caminha por ela conforme a rolagem. */
export function SynapseLine({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.9"] });
  const spring = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const progress = reduced ? scrollYProgress : spring;
  const y = useTransform(progress, (value) => value * (ref.current?.offsetHeight ?? 0));
  const [walking, setWalking] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout> | null>(null);

  useMotionValueEvent(y, "change", (now) => {
    if (reduced || Math.abs(now - (y.getPrevious() ?? now)) < 0.3) return;
    if (rest.current) clearTimeout(rest.current);
    setWalking(true);
    rest.current = setTimeout(() => setWalking(false), 160);
  });
  useEffect(
    () => () => {
      if (rest.current) clearTimeout(rest.current);
    },
    [],
  );

  return (
    <div ref={ref} className="relative">
      <div aria-hidden="true" className="road absolute top-0 bottom-0 left-0 w-11" />
      {children}
      <m.div aria-hidden="true" style={{ y }} className="pointer-events-none absolute top-0 left-[1.375rem] z-10">
        <div className="-translate-x-1/2 -translate-y-full">
          <PixelCanvas {...HERO} scale={1} fps={walking ? 14 : 10} draw={walking ? walk : still} />
        </div>
      </m.div>
    </div>
  );
}
