"use client";

import { useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import * as m from "framer-motion/m";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { DENSITY, WORLD } from "@/game/map";
import type { Draw } from "@/game/pixels";
import { findSecret, useSecrets } from "@/game/progress";
import { boat, scooter } from "@/game/scenery";
import {
  BUG,
  CODE_SMOKE,
  DELIVERY,
  drawBug,
  drawCodeSmoke,
  drawDuck,
  drawGiant,
  drawKnocked,
  drawKraken,
  drawLegacy,
  drawParcel,
  drawRushedClock,
  drawStone,
  drawTeapot,
  GIANT,
  KONAMI,
  KRAKEN,
  PARCEL,
  scenes,
  secretIds,
  spots,
  type SecretId,
} from "@/game/secrets";
import { sectionUrl } from "@/lib/routes";
import { Item } from "../sprite";
import { PixelCanvas } from "./pixel-canvas";

type Spot = { x: number; y: number; width: number; height: number };
type Notice = { id: SecretId; isNew: boolean; at: number; /** Onde o bug foi pego. */ spot?: Spot };
type Playing = Partial<Record<SecretId, Spot>>;
type Discover = (id: SecretId, spot?: Spot) => void;

/** Estado dos segredos: o balão na tela, a noite e o dragão gigante. `active` só no mapa. */
export function useEasterEggs(active: boolean) {
  const t = useTranslations("Secrets");
  const locale = useLocale();
  const found = useSecrets();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [night, setNight] = useState(false);
  const [giant, setGiant] = useState(false);
  const landGiant = useCallback(() => setGiant(false), []);

  /** Cenas em andamento e onde acontecem. */
  const [playing, setPlaying] = useState<Playing>({});
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const discover = useCallback<Discover>((id, spot) => {
    setNotice({ id, spot, isNew: findSecret(id), at: Date.now() });
    const scene = scenes[id];
    if (!scene) return;
    setPlaying((now) => ({ ...now, [id]: spot ?? spots[id as keyof typeof spots] }));
    timers.current.push(setTimeout(() => setPlaying((now) => ({ ...now, [id]: undefined })), scene.time));
  }, []);
  const away = secretIds.flatMap((id) => (playing[id] && scenes[id]?.hides) || []).join();
  const hush = useCallback(() => setNotice(null), []);
  const summon = useCallback(() => {
    setGiant(true);
    discover("konami");
  }, [discover]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 7000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!active) return;
    let typed: string[] = [];
    const onKey = ({ key }: KeyboardEvent) => {
      typed = [...typed, key.length === 1 ? key.toLowerCase() : key].slice(-KONAMI.length);
      if (typed.join() === KONAMI.join()) summon();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, summon]);

  // Recado para quem abre as ferramentas do navegador.
  useEffect(() => {
    const command = t("command");
    Object.assign(window, {
      [command]: () => {
        discover("console");
        return t("console.text");
      },
    });
    console.log(
      `%c${t("hello")}%c\n\n${t("invite", { command: `${command}()` })}\n${new URL(sectionUrl("contact", locale), window.location.origin)}`,
      "background:#160b28;color:#ffe08a;font:bold 18px monospace;padding:10px 14px;border:3px solid #8200da",
      "font:14px monospace",
    );
    return () => {
      Reflect.deleteProperty(window, command);
    };
  }, [t, locale, discover]);

  const toggleNight = () => {
    if (!night) discover("lighthouse");
    setNight(!night);
  };
  return { found, playing, away, notice, night, giant, discover, hush, summon, toggleNight, landGiant };
}

const area = ({ x, y, width, height }: Spot, zoom: number) => ({ left: x * zoom, top: y * zoom, width: width * zoom, height: height * zoom });
/** Fração do trajeto em que a moto passa por cada ponto, para a velocidade não variar. */
const lengths = DELIVERY.map(([x, y], i) => (i ? Math.hypot(x - DELIVERY[i - 1][0], y - DELIVERY[i - 1][1]) : 0));
const total = lengths.reduce((sum, length) => sum + length);
const legs = lengths.map((_, i) => lengths.slice(0, i + 1).reduce((sum, length) => sum + length) / total);
const spotStyle = "absolute cursor-pointer focus-visible:outline-3 focus-visible:outline-[#ffe08a]";

type SpotsProps = { scale: number; active: boolean; night: boolean; playing: Playing; discover: Discover; summon: () => void; toggleNight: () => void };
/** O que dá para tocar no cenário. */
export function SecretSpots({ scale, active, night, playing, discover, summon, toggleNight }: SpotsProps) {
  const t = useTranslations("Secrets");
  const reduced = useReducedMotion();
  const zoom = scale / DENSITY;
  const [knocks, setKnocks] = useState(0);
  const press = useRef<ReturnType<typeof setTimeout>>(undefined);
  const release = () => clearTimeout(press.current);
  useEffect(() => () => clearTimeout(press.current), []);

  const dim = `transition-[filter] duration-700 ${night ? "brightness-50" : ""}`;
  const sprite = (draw: Draw, spot: Spot, fps: number) => <PixelCanvas className={dim} width={spot.width} height={spot.height} scale={zoom} fps={fps} draw={draw} />;
  const layer = useRef<HTMLDivElement>(null);
  /** Onde um elemento em movimento está agora, em pixels de arte. */
  const place = (element: HTMLElement): Spot => {
    const [box, map] = [element.getBoundingClientRect(), layer.current?.getBoundingClientRect() ?? { x: 0, y: 0 }];
    return { x: (box.x - map.x) / zoom, y: (box.y - map.y) / zoom, width: box.width / zoom, height: box.height / zoom };
  };
  const ride = DELIVERY.map(([x, y]) => [(x - 18) * zoom, (y - 23) * zoom]);
  const stops = [[0, 0], [14, 10], [2, 26], [-46, 24], [-24, -8], [0, 0]];
  return (
    <div ref={layer} inert={!active} className="absolute top-0 left-0">
      <button type="button" aria-label={t("lighthouse.label")} aria-pressed={night} onClick={toggleNight} className={spotStyle} style={area(spots.lighthouse, zoom)} />
      {/* Equivalente do código Konami para quem não tem teclado: segurar o castelo. */}
      <div
        aria-hidden="true"
        className="absolute touch-none select-none [-webkit-touch-callout:none]"
        style={area(spots.castle, zoom)}
        onPointerDown={() => {
          release();
          press.current = setTimeout(summon, 900);
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onContextMenu={(event) => event.preventDefault()}
      />
      {(["scooter", "chimney", "clock"] as const).map((id) => (
        <button key={id} type="button" aria-label={t(`${id}.label`)} disabled={!!playing[id]} onClick={() => discover(id)} className={spotStyle} style={area(spots[id], zoom)} />
      ))}
      {playing.scooter && (
        <>
          <div className="absolute" style={{ left: 358 * zoom, top: 200 * zoom }}>
            <PixelCanvas {...PARCEL} scale={zoom} draw={drawParcel} />
          </div>
          {!reduced && (
            <m.div
              className="pointer-events-none absolute top-0 left-0"
              initial={{ x: ride[0][0], y: ride[0][1], scaleX: -1 }}
              animate={{ x: ride.map(([x]) => x), y: ride.map(([, y]) => y) }}
              transition={{ duration: 3.6, ease: "linear", times: legs }}
            >
              <PixelCanvas width={spots.scooter.width} height={spots.scooter.height} scale={zoom} fps={14} draw={scooter} />
            </m.div>
          )}
        </>
      )}
      {playing.chimney && (
        <div className="pointer-events-none absolute" style={{ left: CODE_SMOKE.x * zoom, top: CODE_SMOKE.y * zoom }}>
          <PixelCanvas width={CODE_SMOKE.width} height={CODE_SMOKE.height} scale={zoom} fps={8} still={11} draw={drawCodeSmoke} />
        </div>
      )}
      {playing.clock && (
        <div className="pointer-events-none absolute" style={{ left: 485 * zoom, top: 79 * zoom }}>
          <PixelCanvas width={15} height={15} scale={zoom} fps={14} draw={drawRushedClock} />
        </div>
      )}
      <button type="button" aria-label={t("legacy.label")} onClick={() => discover("legacy")} className={spotStyle} style={area(spots.legacy, zoom)}>
        {sprite(drawLegacy, spots.legacy, 8)}
      </button>
      {playing.kraken ? (
        <div className="pointer-events-none absolute" style={{ left: playing.kraken.x * zoom, top: playing.kraken.y * zoom }}>
          <PixelCanvas {...KRAKEN} scale={zoom} fps={10} frames={66} still={36} draw={drawKraken} />
        </div>
      ) : (
        // Com menos movimento, o barco fica ancorado.
        <div
          className={`absolute ${reduced ? "" : "traveler"}`}
          style={
            {
              left: reduced ? 262 * zoom : 0,
              top: boat.y * zoom,
              "--from": `${-boat.width * zoom}px`,
              "--to": `${WORLD.width * scale}px`,
              animationDuration: `${boat.time}s`,
              animationDelay: `${boat.delay}s`,
            } as React.CSSProperties
          }
        >
          <button
            type="button"
            aria-label={t("kraken.label")}
            onClick={({ currentTarget }) => {
              const { x, width } = place(currentTarget);
              discover("kraken", { ...spots.kraken, x: x + width / 2 - KRAKEN.width / 2 });
            }}
            className="block cursor-pointer focus-visible:outline-3 focus-visible:outline-[#ffe08a]"
          >
            <PixelCanvas width={boat.width} height={boat.height} fps={boat.fps} draw={boat.draw} scale={zoom} className={dim} />
          </button>
        </div>
      )}
      <button type="button" aria-label={t("teapot.label")} onClick={() => discover("teapot")} className={spotStyle} style={area(spots.teapot, zoom)}>
        {sprite(drawTeapot, spots.teapot, 8)}
      </button>
      <button type="button" aria-label={t("duck.label")} onClick={() => discover("duck")} className={spotStyle} style={area(spots.duck, zoom)}>
        {sprite(drawDuck, spots.duck, 8)}
      </button>
      <button type="button" aria-label={t("bug.label")} onClick={() => setKnocks(Math.min(3, knocks + 1))} className={spotStyle} style={area(spots.bug, zoom)}>
        <PixelCanvas key={knocks} className={dim} width={spots.bug.width} height={spots.bug.height} scale={zoom} fps={10} draw={knocks ? drawKnocked : drawStone} />
      </button>
      {knocks === 3 && (
        <m.button
          type="button"
          aria-label={t("bug.catch")}
          onClick={({ currentTarget }) => {
            setKnocks(0);
            discover("bug", place(currentTarget));
          }}
          className={`${spotStyle} p-3`}
          style={{ left: spots.bug.x * zoom, top: (spots.bug.y + 16) * zoom }}
          animate={reduced ? undefined : { x: stops.map(([x]) => x * zoom), y: stops.map(([, y]) => y * zoom), scaleX: [1, 1, -1, -1, 1, 1] }}
          transition={{ duration: 6, ease: "linear", repeat: Infinity, scaleX: { duration: 6, times: [0, 0.2, 0.21, 0.6, 0.61, 1], repeat: Infinity } }}
        >
          <PixelCanvas {...BUG} scale={zoom} fps={12} draw={drawBug} />
        </m.button>
      )}
    </div>
  );
}

/** O dragão gigante cruza a tela, vai e volta. */
export function GiantDragon({ width, height, onEnd }: { width: number; height: number; onEnd: () => void }) {
  const reduced = useReducedMotion();
  const scale = Math.max(3, Math.round(width / 260));
  const size = GIANT.width * scale;
  useEffect(() => {
    const timer = setTimeout(onEnd, reduced ? 2500 : 7000);
    return () => clearTimeout(timer);
  }, [onEnd, reduced]);
  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 z-10"
      initial={reduced ? { x: (width - size) / 2, y: height * 0.3 } : { x: -size, y: height * 0.12, scaleX: 1 }}
      animate={reduced ? undefined : { x: [-size, width, width, -size], y: [height * 0.12, height * 0.28, height * 0.45, height * 0.35], scaleX: [1, 1, -1, -1] }}
      transition={{ duration: 6.8, ease: "linear", times: [0, 0.48, 0.52, 1], scaleX: { duration: 6.8, times: [0, 0.49, 0.5, 1] } }}
    >
      <PixelCanvas {...GIANT} scale={scale} fps={12} draw={drawGiant} />
    </m.div>
  );
}

/** Ponta do balão, em degraus de pixel, apontada para baixo. */
const Tail = () => (
  <svg width="24" height="20" viewBox="0 0 6 5" shapeRendering="crispEdges" className="block">
    <path fill="#160b28" d="M0 0h6v2H5v1H4v1H3v1H2V4H1V2H0z" />
    <path fill="#fff" d="M1 0h4v2H4v1H3v1H2V2H1z" />
  </svg>
);

type Speaker = { x: MotionValue<number>; y: MotionValue<number> };
type BalloonProps = {
  notice: Notice;
  count: number;
  view: { width: number; height: number };
  /** Pixels de tela por pixel de arte, no mapa e nos personagens. */
  zoom: number;
  heroZoom: number;
  facing: number;
  camera: Speaker;
  hero: Speaker;
  pet: Speaker;
};
/** Balão de conversa que sai de quem fala e o acompanha pela tela. */
function Balloon({ notice, count, view, zoom, heroZoom, facing, camera, hero, pet }: BalloonProps) {
  const t = useTranslations("Secrets");
  const width = Math.min(340, view.width - 40);
  /** Meio, topo e pé de quem fala, na tela. */
  const speaker = () => {
    const [cx, cy] = [camera.x.get(), camera.y.get()];
    if (notice.id === "dragon") return [pet.x.get() + cx - facing * 34 * heroZoom, pet.y.get() + cy - 58 * heroZoom, pet.y.get() + cy - 20 * heroZoom];
    if (notice.id === "konami" || notice.id === "console") return [hero.x.get() + cx, hero.y.get() + cy - 62 * heroZoom, hero.y.get() + cy];
    const { x, y, width: w, height: h } = notice.spot ?? spots[notice.id];
    return [(x + w / 2) * zoom + cx, y * zoom + cy, (y + h) * zoom + cy];
  };
  const left = (x: number) => Math.max(20, Math.min(view.width - width - 20, x - width / 2));
  const isAbove = () => speaker()[1] > view.height * 0.4;
  const boxX = useTransform(() => left(speaker()[0]));
  const boxY = useTransform(() => (isAbove() ? speaker()[1] - 22 : speaker()[2] + 22));
  const shift = useTransform(() => (isAbove() ? "-100%" : "0%"));
  const tailX = useTransform(() => Math.max(10, Math.min(width - 34, speaker()[0] - left(speaker()[0]) - 12)));
  const below = useTransform(() => (isAbove() ? "block" : "none"));
  const above = useTransform(() => (isAbove() ? "none" : "block"));

  return (
    <m.div className="absolute top-0 left-0" style={{ x: boxX, y: boxY, width }}>
      <m.div style={{ y: shift }}>
        <div className="fx-pop relative bg-white px-4 py-2.5 leading-snug text-[#160b28] shadow-[0_-4px_0_#160b28,0_4px_0_#160b28,-4px_0_0_#160b28,4px_0_0_#160b28]">
          <p>{t(`${notice.id}.text`)}</p>
          {notice.isNew && <p className="text-[#7008c0]">{t("found", { count, total: secretIds.length })}</p>}
          {notice.isNew && count === secretIds.length && (
            <div className="mt-2 flex items-center gap-3 border-t-3 border-[#d9b3ff] pt-2">
              <Item id="glasses" className="[--s:1.5]" />
              <p>{t("complete")}</p>
            </div>
          )}
          <m.div aria-hidden="true" className="absolute top-full left-0" style={{ x: tailX, display: below }}>
            <Tail />
          </m.div>
          <m.div aria-hidden="true" className="absolute bottom-full left-0" style={{ x: tailX, scaleY: -1, display: above }}>
            <Tail />
          </m.div>
        </div>
      </m.div>
    </m.div>
  );
}

/** A região `status` existe sempre, para leitores de tela anunciarem o balão. */
export function SecretBalloon({ notice, ...props }: Omit<BalloonProps, "notice"> & { notice: Notice | null }) {
  return (
    <div role="status" className="pointer-events-none absolute inset-0 z-30 overflow-clip">
      {notice && <Balloon key={notice.at} notice={notice} {...props} />}
    </div>
  );
}

/** Lista na mochila; só aparece depois do primeiro achado. */
export function SecretList({ found }: { found: SecretId[] }) {
  const t = useTranslations("Secrets");
  if (!found.length) return null;
  const complete = found.length === secretIds.length;
  return (
    <div className="mt-5 border-t-3 border-[#5e44b8] pt-3">
      <h3 className="text-[1.6rem] leading-none text-[#8fe04a]">{t("count", { count: found.length, total: secretIds.length })}</h3>
      <ul className="mt-2 flex flex-wrap gap-x-5">
        {secretIds.map((id) => (
          <li key={id} className={found.includes(id) ? "" : "text-[#a79ecb]"}>{found.includes(id) ? t(`${id}.name`) : "???"}</li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center bg-[#35206a] shadow-[inset_0_0_0_3px_#5e44b8]">
          {complete ? <Item id="glasses" className="[--s:1.5]" /> : <span aria-hidden="true" className="text-3xl text-[#a79ecb]">?</span>}
        </span>
        <p className="leading-tight">{complete ? t("complete") : t("prize")}</p>
      </div>
    </div>
  );
}
