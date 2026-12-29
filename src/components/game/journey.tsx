"use client";

import { animate, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { drawHero, HERO } from "@/game/hero";
import { COMPANION, drawCompanion } from "@/game/oracle";
import { looped, type Draw } from "@/game/pixels";
import { useProgress } from "@/game/progress";
import { CASTLE, DENSITY, LAST_STOP, routeTo, START, stopAt, WORLD, type Point } from "@/game/map";
import { regions } from "@/game/regions";
import { getSkill, profile } from "@/lib/content";
import { chapterFor } from "@/lib/story";
import { sectionUrl } from "@/lib/routes";
import { Period } from "../period";
import { Battle } from "./battle";
import { focusHere } from "./focus";
import { PixelCanvas } from "./pixel-canvas";

const idle: Draw = (p, frame) => drawHero(p, frame, "idle");
const walk: Draw = (p, frame) => drawHero(p, frame, "walk");

const companion = looped(drawCompanion);
/** Parada do boss final: vencido, ele acompanha o protagonista. */
const ORACLE = "oraculo";

/** Pixels do mapa por segundo. */
const SPEED = 62;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function Journey() {
  const t = useTranslations("Journey");
  const locale = useLocale();
  const reduced = useReducedMotion();
  const { cleared, clear, reset } = useProgress();
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ width: 0, height: 0 });
  const [screen, setScreen] = useState<"title" | "map" | "battle">("title");
  const [at, setAt] = useState(-1);
  const [open, setOpen] = useState<number | null>(null);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState(1);
  const x = useMotionValue(START[0]);
  const y = useMotionValue(START[1]);
  const run = useRef(0);
  const motion = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    if (!frame.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setView({ width, height });
    });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      run.current++;
      motion.current?.stop();
    },
    [],
  );

  // O mapa sempre cobre a tela; onde não couber inteiro, a câmera segue o protagonista.
  const scale = Math.max(2, Math.ceil(Math.max(view.width / WORLD.width, view.height / WORLD.height)));
  const heroScale = (scale / DENSITY) * 0.75;
  const follow = (size: number, length: number) => (value: number) => Math.round(clamp(size / 2 - value * scale, size - length * scale, 0));
  const cameraX = useTransform(x, follow(view.width, WORLD.width));
  const cameraY = useTransform(y, follow(view.height, WORLD.height));
  const heroX = useTransform(x, (value) => Math.round(value * scale));
  const heroY = useTransform(y, (value) => Math.round(value * scale));

  const goTo = useCallback(
    async (target: number) => {
      const id = ++run.current;
      motion.current?.stop();
      setOpen(null);
      const path: Point[] = [];
      if (target > at) for (let i = at + 1; i <= target; i++) path.push(...routeTo(i).slice(1));
      else for (let i = at; i > target; i--) path.push(...routeTo(i).reverse().slice(1));

      setAt(target);
      if (reduced) {
        const end = path.at(-1);
        if (end) {
          x.set(end[0]);
          y.set(end[1]);
        }
      } else {
        setWalking(true);
        for (const [toX, toY] of path) {
          const [fromX, fromY] = [x.get(), y.get()];
          if (Math.abs(toX - fromX) > 2) setFacing(toX > fromX ? 1 : -1);
          const step = animate(0, 1, {
            duration: Math.hypot(toX - fromX, toY - fromY) / SPEED,
            ease: "linear",
            onUpdate: (k) => {
              x.set(fromX + (toX - fromX) * k);
              y.set(fromY + (toY - fromY) * k);
            },
          });
          motion.current = step;
          await step;
          if (run.current !== id) return;
        }
        setWalking(false);
        setFacing(1);
      }
      setOpen(target);
    },
    [at, reduced, x, y],
  );

  // O painel fica do lado oposto ao protagonista, para não escondê-lo.
  const focusY = open === null ? 0 : stopAt(open)[1];
  const panelOnTop = focusY * scale + follow(view.height, WORLD.height)(focusY) > view.height * 0.5;

  const reachable = (index: number) => index === 0 || cleared.includes(regions[index - 1].id);
  const choose = (index: number) => {
    if (walking) return;
    if (reachable(index)) void goTo(index);
    else setOpen(index);
  };

  /** Retoma de onde o visitante parou: a última região vencida. */
  const begin = () => {
    const last = cleared.length - 1;
    if (last >= 0) {
      setAt(last);
      x.set(stopAt(last)[0]);
      y.set(stopAt(last)[1]);
    }
    setScreen("map");
  };

  // Depois da última região vem o castelo, que não tem boss.
  const current = open === null ? undefined : regions[open];
  const chapter = current && chapterFor(current.job.id);
  const locked = open !== null && !reachable(open);
  const bossName = current?.name[locale] ?? "";
  const placeName = (index: number) => regions[index]?.boss.place?.name[locale] ?? regions[index]?.job.shortName ?? t("castle");
  const ready = view.width > 0;
  const battling = screen === "battle" && current;

  return (
    <div ref={frame} data-theme="dark" className="relative h-[calc(100dvh-5.75rem)] min-h-[34rem] overflow-clip bg-[#25307a] text-white lg:h-[calc(100dvh-4.5rem)]">
      {ready && !battling && (
        <m.div style={{ x: cameraX, y: cameraY }} className="absolute top-0 left-0">
          {["map", "sea"].map((layer) => (
            // eslint-disable-next-line @next/next/no-img-element -- pixel art: o otimizador borraria os pixels.
            <img
              key={layer}
              src={`/journey/${layer}.png`}
              alt=""
              {...WORLD}
              className={`max-w-none [image-rendering:pixelated] ${layer === "sea" ? "sea absolute top-0 left-0" : ""}`}
              style={{ width: WORLD.width * scale, height: WORLD.height * scale }}
            />
          ))}
          {screen === "map" && (
            <ol aria-label={t("map")}>
              {[...regions, null].map((region, index) => {
                const done = region ? cleared.includes(region.id) : false;
                const isOpen = reachable(index);
                const [left, top] = region ? stopAt(index) : CASTLE.at;
                return (
                  <li key={index} className="absolute" style={{ left: left * scale, top: top * scale }}>
                    <button
                      type="button"
                      aria-disabled={walking}
                      aria-current={at === index ? "location" : undefined}
                      onClick={() => choose(index)}
                      className="group absolute top-1 left-0 flex -translate-x-1/2 flex-col items-center px-2 pt-1 pb-2 whitespace-nowrap focus-visible:outline-3 focus-visible:outline-[#ffe08a]"
                    >
                      <span
                        aria-hidden="true"
                        className={`grid size-7 place-items-center font-bold text-[#160b28] shadow-[0_0_0_3px_#160b28,inset_0_-4px_0_#00000040] ${done ? "bg-[#6ee07a]" : isOpen ? "fx-blink bg-[#ffe08a]" : "bg-[#a79ecb]"}`}
                      >
                        {region ? index + 1 : "!"}
                      </span>
                      <span className="mt-2 bg-[#160b28] px-2 py-0.5 leading-tight group-hover:bg-[#8200da]">
                        {region && <span className="sr-only">{t("region", { number: index + 1, name: "" })}</span>}
                        {placeName(index)}
                      </span>
                      <span className="sr-only">{done ? t("cleared") : isOpen ? "" : t("locked")}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
          <m.div aria-hidden="true" style={{ x: heroX, y: heroY }} className="pointer-events-none absolute top-0 left-0">
            <div className="absolute" style={{ left: (-HERO.width * heroScale) / 2, top: -(HERO.height - 2) * heroScale, transform: `scaleX(${facing})` }}>
              <PixelCanvas {...HERO} scale={heroScale} fps={walking ? 14 : 10} draw={walking ? walk : idle} />
            </div>
            {cleared.includes(ORACLE) && (
              <div className="absolute" style={{ left: -HERO.width * heroScale * 0.95 * facing - (COMPANION.width * heroScale) / 2, top: -HERO.height * heroScale * 1.02 }}>
                <PixelCanvas {...COMPANION} scale={heroScale} fps={10} draw={companion} />
              </div>
            )}
          </m.div>
        </m.div>
      )}

      {screen === "title" && (
        <div className="absolute inset-0 grid place-items-center bg-[#160b28]/65 p-6">
          <div className="pixel-box w-full max-w-xl px-6 py-8 text-center sm:px-10">
            <p className="text-[#d9b3ff]">{t("tagline")}</p>
            <p className="mt-2 text-5xl leading-none text-balance text-[#ffe08a] sm:text-7xl">{profile.name}</p>
            <p className="mt-3 text-balance">{t("subtitle")}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-5">
              <button type="button" onClick={begin} className="pixel-btn text-[1.7rem]">
                {t(cleared.length ? "resume" : "start")}
              </button>
              <Link href={sectionUrl("experience", locale)} className="pixel-btn pixel-btn-ghost text-[1.7rem]">{t("cv")}</Link>
            </div>
          </div>
        </div>
      )}

      {screen === "map" && (
        <div className="absolute inset-x-4 top-4 z-10 flex flex-wrap justify-end gap-3">
          <p className="mr-auto self-center bg-[#160b28] px-3 py-1.5">{t("team", { count: cleared.length, total: regions.length })}</p>
          {cleared.length > 0 && !walking && (
            <button
              type="button"
              className="pixel-btn pixel-btn-ghost"
              onClick={() => {
                reset();
                setOpen(null);
                setAt(-1);
                x.set(START[0]);
                y.set(START[1]);
              }}
            >
              {t("reset")}
            </button>
          )}
          <Link href={sectionUrl("experience", locale)} className="pixel-btn pixel-btn-ghost">{t("cv")}</Link>
        </div>
      )}

      {screen === "map" && open === null && !walking && (
        <nav aria-label={t("map")} className="absolute inset-x-4 bottom-6 z-10 flex flex-wrap justify-center gap-4">
          {at > 0 && (
            <button type="button" onClick={() => choose(at - 1)} className="pixel-btn pixel-btn-ghost">
              {t("previousRegion")}
            </button>
          )}
          {at < LAST_STOP && reachable(at + 1) && (
            <button type="button" ref={focusHere} onClick={() => choose(at + 1)} className="pixel-btn">
              {t("goTo", { name: placeName(at + 1) })}
            </button>
          )}
        </nav>
      )}

      {screen === "map" && open !== null && (
        <div
          role="group"
          aria-label={placeName(open)}
          className={`pixel-box absolute left-1/2 z-20 w-[min(36rem,calc(100%-3rem))] -translate-x-1/2 px-5 py-4 ${panelOnTop ? "top-24" : "bottom-6"}`}
        >
          {current ? (
            <>
              {!current.boss.place && <p className="text-[#d9b3ff]"><Period start={current.job.start} end={current.job.end} /></p>}
              <h2 className="text-[2rem] leading-none">{current.boss.place?.title[locale] ?? current.job.company}</h2>
              <p className="mt-2" aria-live="polite">
                {locked ? t("blocked") : `${t("boss", { boss: bossName })}, ${current.boss.title[locale]}. ${current.boss.place?.hint[locale] ?? t("hint")}`}
              </p>
              {!locked && !current.boss.place && chapter?.via && <p className="mt-1 text-[#ffe08a]">{t("carried", { skill: getSkill(chapter.via).name[locale] })}</p>}
            </>
          ) : (
            <>
              <h2 className="text-[2rem] leading-none text-[#ffe08a]">{locked ? t("castle") : t("end")}</h2>
              <p className="mt-2" aria-live="polite">{locked ? t("blocked") : t("endText")}</p>
            </>
          )}
          {!current && !locked && (
            <ul className="mt-3 flex flex-wrap gap-x-4 text-[#d9b3ff]">
              {regions.map((region) => <li key={region.id}>{region.name[locale]}</li>)}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-4">
            {!locked &&
              (current ? (
                <button key={open} type="button" ref={focusHere} onClick={() => setScreen("battle")} className="pixel-btn">
                  {t("fight", { boss: bossName })}
                </button>
              ) : (
                <Link ref={focusHere} href={sectionUrl("contact", locale)} className="pixel-btn">{t("contact")}</Link>
              ))}
            <button type="button" onClick={() => setOpen(null)} className="pixel-btn pixel-btn-ghost">{t("close")}</button>
          </div>
        </div>
      )}

      {battling && (
        <Battle
          region={current}
          width={view.width}
          height={view.height}
          onWin={() => clear(current.id)}
          onLeave={() => {
            setScreen("map");
            setOpen(null);
          }}
        />
      )}
    </div>
  );
}
