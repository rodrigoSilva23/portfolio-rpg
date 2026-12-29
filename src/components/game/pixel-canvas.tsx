"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { Draw } from "@/game/pixels";

type Props = {
  width: number;
  height: number;
  scale: number;
  /** Mantenha estável (fora do componente ou em useCallback): mudar a função redesenha. */
  draw: Draw;
  /** Quadros por segundo; 0 desenha uma vez só. */
  fps?: number;
  className?: string;
};

/** Tela de pixels ampliada sem borrar. É decorativa: o texto equivalente fica fora dela. */
export function PixelCanvas({ width, height, scale, draw, fps = 0, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const ctx = ref.current?.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    let frame = 0;
    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      draw(ctx, frame++);
    };
    paint();
    if (!fps || reduced) return;
    const timer = setInterval(() => !document.hidden && paint(), 1000 / fps);
    return () => clearInterval(timer);
  }, [draw, fps, reduced, width, height]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      aria-hidden="true"
      className={`block max-w-none [image-rendering:pixelated] ${className ?? ""}`}
      style={{ width: width * scale, height: height * scale }}
    />
  );
}
