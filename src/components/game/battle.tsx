"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import { BOSS, bossSprites } from "@/game/bosses";
import { drawHero, HERO } from "@/game/hero";
import type { Ctx, Draw } from "@/game/pixels";
import { ARENA } from "@/game/map";
import type { Region } from "@/game/regions";
import { projectForJob } from "@/lib/content";
import { chapterFor } from "@/lib/story";
import { jobUrl, projectUrl } from "@/lib/routes";
import { focusHere } from "./focus";
import { PixelCanvas } from "./pixel-canvas";

const heroIdle: Draw = (ctx, frame) => drawHero(ctx, frame, "idle");
const heroCast: Draw = (ctx, frame) => drawHero(ctx, frame, "cast");

type Step = { kind: "intro" | "choose" | "won" } | { kind: "hit" | "counter"; index: number };

function Health({ name, value, max, className }: { name: string; value: number; max: number; className: string }) {
  const t = useTranslations("Journey");
  return (
    <div className={`pixel-box absolute z-10 w-36 px-3 py-2 sm:w-56 ${className}`}>
      <p className="truncate leading-tight font-semibold">{name}</p>
      <div role="meter" aria-label={t("health", { name })} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="mt-1 h-3 bg-[#160b28] p-[2px]">
        <div
          className={`h-full origin-left transition-transform delay-300 duration-500 [transition-timing-function:steps(8)] ${value / max > 0.4 ? "bg-[#6ee07a]" : "bg-[#ffb627]"}`}
          style={{ transform: `scaleX(${value / max})` }}
        />
      </div>
    </div>
  );
}

type Props = { region: Region; width: number; height: number; onWin: () => void; onLeave: () => void };

/** Batalha por turnos: cada mensagem espera o visitante, e não há como perder. */
export function Battle({ region, width, height, onWin, onLeave }: Props) {
  const t = useTranslations("Journey");
  const locale = useLocale();
  const { job, boss } = region;
  const name = region.name[locale];
  const project = projectForJob(job.id);
  const [bossIdle] = useState(() => (ctx: Ctx, frame: number) => bossSprites[boss.skill](ctx, frame));
  const [bossHurt] = useState(() => (ctx: Ctx, frame: number) => bossSprites[boss.skill](ctx, frame, true));
  const [step, setStep] = useState<Step>({ kind: "intro" });
  const [used, setUsed] = useState<number[]>([]);

  const total = boss.moves.length;
  const counters = Math.max(0, step.kind === "counter" || step.kind === "choose" ? used.length : used.length - 1);
  const stage = height - 232;
  const scale = Math.max(2, Math.floor(Math.min(width / 125, (stage * 0.84) / BOSS.height)));

  const arena = Math.max(2, Math.ceil(stage / 150), Math.ceil(width / ARENA.width));

  const win = () => {
    setUsed(boss.moves.map((_, index) => index));
    setStep({ kind: "won" });
    onWin();
  };
  const next = () => {
    if (step.kind === "hit") return used.length === total ? win() : setStep({ kind: "counter", index: used.length - 1 });
    setStep({ kind: "choose" });
  };

  const text = {
    intro: boss.intro[locale],
    choose: t("choose"),
    won: "",
    hit: step.kind === "hit" ? boss.moves[step.index].log[locale] : "",
    counter: step.kind === "counter" ? boss.attacks[step.index % boss.attacks.length][locale] : "",
  }[step.kind];

  // A chave muda a cada passo para as animações recomeçarem.
  const beat = `${step.kind}-${used.length}`;

  return (
    <section aria-label={t("battle", { boss: name })} className="absolute inset-0 flex flex-col overflow-hidden bg-[#1b0f3a]">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- pixel art: o otimizador borraria os pixels. */}
        <img
          src={`/journey/arena-${job.id}.png`}
          alt=""
          {...ARENA}
          className="absolute bottom-0 left-1/2 max-w-none -translate-x-1/2 [image-rendering:pixelated]"
          style={{ width: ARENA.width * arena, height: ARENA.height * arena }}
        />
        <Health name={t("hero")} value={10 - counters * 2} max={10} className="top-5 left-5" />
        <Health name={name} value={total - used.length} max={total} className="top-5 right-5" />

        <div key={`hero-${beat}`} className={`absolute bottom-[8%] left-[8%] md:left-[18%] ${step.kind === "hit" ? "fx-lunge" : step.kind === "counter" ? "fx-hurt" : ""}`}>
          <PixelCanvas {...HERO} scale={scale} fps={6} draw={step.kind === "hit" ? heroCast : heroIdle} />
        </div>
        <div
          key={`boss-${beat}`}
          className={`absolute right-[2%] bottom-[16%] md:right-[14%] ${step.kind === "hit" ? "fx-hurt" : step.kind === "counter" ? "fx-lunge-back" : step.kind === "won" ? "fx-faint" : ""}`}
        >
          <PixelCanvas {...BOSS} scale={scale} fps={8} draw={step.kind === "hit" ? bossHurt : bossIdle} />
        </div>
        {step.kind === "hit" && (
          <div key={`fx-${beat}`} aria-hidden="true">
            <span className="fx-shot absolute bottom-[34%] text-4xl font-bold text-[#ffe08a] [text-shadow:3px_3px_0_#160b28]">{"</>"}</span>
            <span className="fx-damage absolute right-[22%] bottom-[60%] text-5xl font-bold text-white [text-shadow:4px_4px_0_#160b28]">-{Math.round(100 / total)}</span>
          </div>
        )}
        {step.kind !== "won" && (
          <button type="button" onClick={win} className="pixel-btn pixel-btn-ghost absolute bottom-6 left-1/2 z-10 -translate-x-1/2 md:right-6 md:left-auto md:translate-x-0">
            {t("skip")}
          </button>
        )}
      </div>

      <div className="relative z-10 min-h-58 bg-[#160b28] p-4 pt-3">
        <div className="pixel-box m-1 flex min-h-48 flex-col justify-between gap-4 px-5 py-4">
          {step.kind === "won" ? (
            <>
              <div>
                <h2 className="text-[2rem] font-bold text-[#ffe08a]">{t("defeated", { boss: name })}</h2>
                <p>{t("joined", { boss: name })}</p>
                <p className="mt-2 max-w-[70ch] text-pretty text-[#d9b3ff]">{chapterFor(job.id)?.text[locale]}</p>
              </div>
              <div className="flex flex-wrap gap-4">
                <button type="button" ref={focusHere} onClick={onLeave} className="pixel-btn">{t("back")}</button>
                {project && (
                  <Link href={projectUrl(project.slug, locale)} className="pixel-btn pixel-btn-ghost">{project.title[locale]}</Link>
                )}
                <Link href={jobUrl(job.id, locale)} className="pixel-btn pixel-btn-ghost">{t("experience")}</Link>
              </div>
            </>
          ) : (
            <>
              <p aria-live="polite">{text}</p>
              {step.kind === "choose" ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {boss.moves.map((move, index) => (
                    <button
                      key={move.name.pt}
                      type="button"
                      disabled={used.includes(index)}
                      ref={index === boss.moves.findIndex((_, i) => !used.includes(i)) ? focusHere : undefined}
                      onClick={() => {
                        setUsed([...used, index]);
                        setStep({ kind: "hit", index });
                      }}
                      className="pixel-btn disabled:pointer-events-none disabled:opacity-35"
                    >
                      {move.name[locale]}
                    </button>
                  ))}
                </div>
              ) : (
                <button key={beat} type="button" ref={focusHere} onClick={next} className="pixel-btn self-end">
                  {t("next")} <span aria-hidden="true" className="fx-blink ml-1 inline-block size-2.5 bg-current" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
