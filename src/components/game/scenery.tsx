"use client";

import { useReducedMotion } from "framer-motion";
import { memo, useEffect, useRef } from "react";
import { DENSITY, WIND, WORLD } from "@/game/map";
import { actors, nightActors, travelers } from "@/game/scenery";
import { drawNight, drawTwinkle } from "@/game/secrets";
import { PixelCanvas } from "./pixel-canvas";

/** Milissegundos de cada quadro do vento. */
const GUST = 380;

/** Tudo que se mexe sozinho no mapa. Fica atrás dos nomes das regiões e do protagonista. */
export const Scenery = memo(function Scenery({ scale, night, away }: { /** Pixels de tela por unidade do mapa. */ scale: number; night: boolean; /** Chaves, separadas por vírgula, do que saiu de cena. */ away: string }) {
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

  const stage = (list: typeof actors) =>
    list.filter(({ key }) => !away.split(",").includes(key)).map(({ key, x, y, width, height, fps, draw }) => (
      <div key={key} className="absolute" style={{ left: x * zoom, top: y * zoom }}>
        <PixelCanvas width={width} height={height} fps={fps} draw={draw} scale={zoom} />
      </div>
    ));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-clip">
      <canvas ref={wind} width={width} height={height} className="absolute top-0 left-0 max-w-none [image-rendering:pixelated]" style={{ width: width * zoom, height: height * zoom }} />
      {stage(actors.filter(({ glow }) => !glow))}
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
      <div className={`absolute inset-0 bg-[#2a2a78] mix-blend-multiply transition-opacity duration-700 ${night ? "opacity-90" : "opacity-0"}`} />
      {night && (
        <>
          <PixelCanvas width={width} height={height} scale={zoom} draw={drawNight} className="absolute top-0 left-0" />
          <PixelCanvas width={width} height={height} scale={zoom} draw={drawTwinkle} className="fx-blink absolute top-0 left-0" />
        </>
      )}
      {stage(actors.filter(({ glow }) => glow))}
      {night && stage(nightActors)}
    </div>
  );
});
