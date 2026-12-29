"use client";

import { useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { useEffect, useRef, useState } from "react";
import { drawHero, HERO } from "@/game/hero";
import type { Draw } from "@/game/pixels";
import { PixelCanvas } from "./game/pixel-canvas";

const still: Draw = (ctx, frame) => drawHero(ctx, frame, "idle");
const walk: Draw = (ctx, frame) => drawHero(ctx, frame, "walk");

/** Linha vertical que se ilumina conforme a rolagem. Com `walker`, o avatar caminha na ponta dela. */
export function SynapseLine({ walker = false, children }: { walker?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.9"] });
  const spring = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const progress = reduced ? scrollYProgress : spring;
  const y = useTransform(progress, (value) => value * (ref.current?.offsetHeight ?? 0));
  const [walking, setWalking] = useState(false);
  const rest = useRef<ReturnType<typeof setTimeout> | null>(null);

  useMotionValueEvent(y, "change", (now) => {
    if (!walker || reduced || Math.abs(now - (y.getPrevious() ?? now)) < 0.3) return;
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
      <div aria-hidden="true" className="absolute top-0 bottom-0 left-[1.3125rem] w-0.5 bg-line-soft">
        <m.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-signal" />
      </div>
      {children}
      {walker && (
        <m.div aria-hidden="true" style={{ y }} className="pointer-events-none absolute top-0 left-[1.375rem] z-10">
          <div className="-translate-x-1/2 -translate-y-full">
            <PixelCanvas {...HERO} scale={2} fps={walking ? 9 : 5} draw={walking ? walk : still} />
          </div>
        </m.div>
      )}
    </div>
  );
}
