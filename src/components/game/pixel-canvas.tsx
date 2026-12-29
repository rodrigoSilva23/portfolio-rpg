"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { Pixels, type Draw } from "@/game/pixels";

type Props = {
  width: number;
  height: number;
  scale: number;
  /** Mantenha estável (fora do componente ou em useMemo): mudar a função recomeça a animação. */
  draw: Draw;
  /** Quadros por segundo; 0 desenha uma vez só. */
  fps?: number;
  /** Para depois deste número de quadros; sem ele, repete sem fim. */
  frames?: number;
  /** Quadro mostrado a quem prefere menos movimento. */
  still?: number;
  className?: string;
};

/** Tela de pixels ampliada sem borrar. É decorativa: o texto equivalente fica fora dela. */
export function PixelCanvas({ width, height, scale, draw, fps = 0, frames = Infinity, still = 0, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // Em escala quebrada, amplia por um número inteiro e deixa o navegador reduzir o resto:
    // assim todos os pixels ficam do mesmo tamanho.
    const exact = scale * window.devicePixelRatio;
    const zoom = Math.abs(exact - Math.round(exact)) < 0.01 ? 1 : Math.ceil(exact);
    canvas.width = width * zoom;
    canvas.height = height * zoom;
    canvas.style.imageRendering = zoom > 1 ? "auto" : "pixelated";
    const target = canvas.getContext("2d");
    const ctx = zoom > 1 ? new OffscreenCanvas(width, height).getContext("2d") : target;
    if (!ctx || !target) return;
    target.imageSmoothingEnabled = false;
    const image = ctx.createImageData(width, height);
    const pixels = new Pixels(width, height, image.data);
    let frame = reduced ? still : 0;
    const paint = () => {
      pixels.clear();
      draw(pixels, frame++);
      ctx.putImageData(image, 0, 0);
      if (ctx === target) return;
      target.clearRect(0, 0, canvas.width, canvas.height);
      target.drawImage(ctx.canvas, 0, 0, canvas.width, canvas.height);
    };
    paint();
    if (!fps || reduced) return;
    // Fora da câmera, a animação espera.
    let seen = true;
    const watcher = new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting;
    });
    watcher.observe(canvas);
    const timer = setInterval(() => {
      if (document.hidden || !seen) return;
      if (frame > frames) clearInterval(timer);
      else paint();
    }, 1000 / fps);
    return () => {
      clearInterval(timer);
      watcher.disconnect();
    };
  }, [draw, fps, frames, reduced, still, scale, width, height]);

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
