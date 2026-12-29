"use client";

import { useReducedMotion } from "framer-motion";
import { memo, useEffect, useRef } from "react";
import { DENSITY, WIND, WORLD } from "@/game/map";
import { actors, travelers } from "@/game/scenery";
import { PixelCanvas } from "./pixel-canvas";

/** Milissegundos de cada quadro do vento. */
const GUST = 380;

/** Tudo que se mexe sozinho no mapa. Fica atrás dos nomes das regiões e do protagonista. */
export const Scenery = memo(function Scenery({ scale }: { /** Pixels de tela por unidade do mapa. */ scale: number }) {
  const reduced = useReducedMotion();
  const wind = useRef<HTMLCanvasElement>(null);
  const [width, height] = [WORLD.width * DENSITY, WORLD.height * DENSITY];
  const zoom = scale / DENSITY;

  // wind.png guarda, um embaixo do outro, só os pixels de água, árvores e capim que mudam em cada quadro.
  useEffect(() => {
    const ctx = wind.current?.getContext("2d");
    if (!ctx || reduced) return;
    const sheet = new Image();
    sheet.src = "/journey/wind.png";
    let frame = 0;
    const timer = setInterval(() => {
      if (document.hidden || !sheet.complete || !sheet.naturalWidth) return;
      frame = (frame + 1) % WIND;
      ctx.clearRect(0, 0, width, height);
      if (frame) ctx.drawImage(sheet, 0, (frame - 1) * height, width, height, 0, 0, width, height);
    }, GUST);
    return () => clearInterval(timer);
  }, [reduced, width, height]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-clip">
      <canvas ref={wind} width={width} height={height} className="absolute top-0 left-0 max-w-none [image-rendering:pixelated]" style={{ width: width * zoom, height: height * zoom }} />
      {actors.map(({ key, x, y, ...sprite }) => (
        <div key={key} className="absolute" style={{ left: x * zoom, top: y * zoom }}>
          <PixelCanvas {...sprite} scale={zoom} />
        </div>
      ))}
      {!reduced &&
        travelers.map(({ key, y, time, delay, ...sprite }) => (
          <div
            key={key}
            className="traveler absolute left-0"
            style={{ top: y * zoom, "--from": `${-sprite.width * zoom}px`, "--to": `${width * zoom}px`, animationDuration: `${time}s`, animationDelay: `${delay}s` } as React.CSSProperties}
          >
            <PixelCanvas {...sprite} scale={zoom} />
          </div>
        ))}
    </div>
  );
});
