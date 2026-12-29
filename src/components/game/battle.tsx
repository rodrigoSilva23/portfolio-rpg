"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BOSS, bossSprites } from "@/game/bosses";
import { drawHero, HERO } from "@/game/hero";
import { bossEffects, FX, moveEffects, PET, petFire, petGuard, type Aim } from "@/game/effects";
import type { ItemId } from "@/game/items";
import { DRAGON, drawDragon, drawHatching } from "@/game/dragon";
import { hash, looped, type Draw } from "@/game/pixels";
import { ARENA } from "@/game/map";
import type { Region } from "@/game/regions";
import { projectForJob } from "@/lib/content";
import { chapterFor } from "@/lib/story";
import { jobUrl, projectUrl } from "@/lib/routes";
import { Item } from "../sprite";
import { focusHere } from "./focus";
import { PixelCanvas } from "./pixel-canvas";

/** Os personagens andam na metade do ritmo dos golpes, então o impacto cai no mesmo instante. */
const FPS = FX.fps / 2;
const IMPACT = FX.impact / 2;
const reeling = (frame: number) => frame >= IMPACT && frame < IMPACT + 8;
/** Desenhos do protagonista em cada momento da luta, com os itens que ele carrega. */
function heroDraws(gear: readonly ItemId[]): Record<Step["kind"], Draw> {
  const idle: Draw = (p, frame) => drawHero(p, frame, "idle", gear);
  return {
    intro: idle,
    choose: idle,
    hit: (p, frame) => drawHero(p, frame, frame < 16 ? "cast" : "idle", gear),
    counter: (p, frame) => drawHero(p, frame, reeling(frame) ? "hurt" : "idle", gear),
    won: (p, frame) => drawHero(p, frame, "win", gear),
  };
}
const petIdle: Draw = (p, frame) => drawDragon(p, frame, "fly");
const petAttack: Draw = (p, frame) => drawDragon(p, frame, frame * 2 >= PET.launch - 3 && frame * 2 < PET.launch + 8 ? "fire" : "fly");
const SHADOW = { width: 150, height: 18 };
const shadow: Draw = (p) => {
  p.disc("#160b2840", 75, 9, 73, 8);
  p.disc("#160b2866", 75, 9, 60, 5);
};

/** Desenhos de um boss: parado, golpeado e desfeito em pixels de luz. */
function bossDraws(skill: string) {
  const sprite = bossSprites[skill];
  const idle = looped((p, frame) => sprite(p, frame));
  const hit: Draw = (p, frame) => {
    if (!reeling(frame)) return idle(p, frame);
    sprite(p, frame, true);
    if (frame < IMPACT + 2) p.flash(0.75);
  };
  const faint: Draw = (p, frame) => {
    sprite(p, 0, true);
    const gone = (frame - 3) / 16;
    for (let y = 0; y < p.height; y++)
      for (let x = 0; x < p.width; x++) {
        if (!p.solid(x, y)) continue;
        const left = hash(x >> 1, y >> 1) * 0.7 + (y / p.height) * 0.3 - gone;
        if (left < 0) p.data[(y * p.width + x) * 4 + 3] = 0;
        else if (left < 0.14) p.dot(left < 0.07 ? "#ffffff" : "#c07eff", x, y);
      }
  };
  return { idle, hit, faint };
}

type Step = { kind: "intro" | "choose" | "won" } | { kind: "hit" | "counter"; index: number };

function Health({ name, value, max, className }: { name: string; value: number; max: number; className: string }) {
  const t = useTranslations("Journey");
  return (
    <div className={`pixel-box absolute z-10 w-36 px-3 py-2 sm:w-56 ${className}`}>
      <p className="truncate leading-tight font-semibold">{name}</p>
      <div role="meter" aria-label={t("health", { name })} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="mt-1 h-3 bg-[#160b28] p-[2px]">
        <div
          className={`h-full origin-left transition-transform delay-(--impact) duration-500 motion-reduce:delay-0 [transition-timing-function:steps(8)] ${value / max > 0.4 ? "bg-[#6ee07a]" : "bg-[#ffb627]"}`}
          style={{ transform: `scaleX(${value / max})` }}
        />
      </div>
    </div>
  );
}

type Props = { region: Region; /** Itens já ganhos. */ gear: ItemId[]; width: number; height: number; onWin: () => void; onLeave: () => void };

/** Batalha por turnos: cada mensagem espera o visitante, e não há como perder. */
export function Battle({ region, gear, width, height, onWin, onLeave }: Props) {
  const t = useTranslations("Journey");
  const locale = useLocale();
  const { job, boss } = region;
  const name = region.name[locale];
  const project = projectForJob(job.id);
  const [draws] = useState(() => bossDraws(boss.skill));
  const heroes = useMemo(() => heroDraws(gear), [gear]);
  // O filhote que nasce nesta vitória só aparece no fim dela.
  const [hasPet] = useState(() => gear.includes("dragon"));
  const hatching = region.item === "dragon" && !hasPet;
  const [step, setStep] = useState<Step>({ kind: "intro" });
  const [used, setUsed] = useState<number[]>([]);

  const total = boss.moves.length;
  const counters = Math.max(0, step.kind === "counter" || step.kind === "choose" ? used.length : used.length - 1);
  const stage = height - 232;
  // Um pixel da arte ocupa sempre um número inteiro de pixels da tela, para não deformar.
  const density = Math.max(2, Math.round(window.devicePixelRatio));
  const scale = Math.max(1, Math.floor(Math.min(width / 236, (stage * 0.86) / BOSS.height) * density) / density);
  const arena = Math.max(1, Math.ceil(stage / ARENA.height), Math.ceil((width + 16) / ARENA.width));

  // A cena em pixels da arte: posições dos dois e a mira dos golpes.
  const scene = { width: Math.ceil(width / scale), height: Math.ceil(stage / scale) };
  const wide = width >= 768;
  const hero = { left: Math.round(scene.width * (wide ? 0.18 : 0.02)), bottom: Math.round(scene.height * 0.08) };
  const foe = { left: scene.width - BOSS.width - Math.round(scene.width * (wide ? 0.14 : 0)), bottom: Math.round(scene.height * 0.13) };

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

  const action = step.kind === "hit" || step.kind === "counter" ? step : null;
  const fx = action && (action.kind === "hit" ? moveEffects[boss.moves[action.index].fx] : bossEffects[boss.skill]);
  const [heroTop, foeTop] = [scene.height - hero.bottom - HERO.height, scene.height - foe.bottom - BOSS.height];
  const [fromX, fromY, toX, toY] = action?.kind === "counter" ? [foe.left + 66, foeTop + 72, hero.left + 24, heroTop + 34] : [hero.left + 42, heroTop + 31, foe.left + 84, foeTop + 82];
  // O dragão voa atrás do protagonista ou, em tela estreita, acima dele.
  const pet = wide ? { left: hero.left - 40, bottom: hero.bottom + 30 } : { left: hero.left, bottom: hero.bottom + 64 };
  const [petX, petY] = [pet.left + 36, scene.height - pet.bottom - 20];
  const attacking = action?.kind === "hit";
  const effect = useMemo<Draw | null>(() => {
    const aim: Aim = { from: [fromX, fromY], to: [toX, toY] };
    return (
      fx &&
      ((p, frame) => {
        fx(p, frame, aim);
        if (hasPet) (attacking ? petFire : petGuard)(p, frame, attacking ? { from: [petX, petY], to: aim.to } : aim);
      })
    );
  }, [fx, fromX, fromY, toX, toY, hasPet, attacking, petX, petY]);
  const place = ({ left, bottom }: typeof hero) => ({ left: left * scale, bottom: bottom * scale });

  // A chave muda a cada passo para as animações recomeçarem.
  const beat = `${step.kind}-${used.length}`;

  return (
    <section aria-label={t("battle", { boss: name })} style={{ "--impact": `${(FX.impact / FX.fps) * 1000}ms` } as React.CSSProperties} className="absolute inset-0 flex flex-col overflow-hidden bg-[#1b0f3a]">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <Health name={t("hero")} value={10 - counters * (hasPet ? 1 : 2)} max={10} className="top-5 left-5" />
        <Health name={name} value={total - used.length} max={total} className="top-5 right-5" />

        <div className={`absolute inset-0 ${step.kind === "hit" ? "fx-shake" : step.kind === "counter" ? "fx-shake-back" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- pixel art: o otimizador borraria os pixels. */}
          <img
            src={`/journey/arena-${region.id}.png`}
            alt=""
            {...ARENA}
            className="absolute bottom-0 left-1/2 max-w-none -translate-x-1/2 [image-rendering:pixelated]"
            style={{ width: ARENA.width * arena, height: ARENA.height * arena }}
          />
          <div aria-hidden="true" className="absolute" style={place({ left: hero.left - 12, bottom: hero.bottom - 5 })}>
            <PixelCanvas {...SHADOW} scale={scale / 2} draw={shadow} />
          </div>
          {step.kind !== "won" && (
            <div aria-hidden="true" className="absolute" style={place({ left: foe.left + 9, bottom: foe.bottom - 7 })}>
              <PixelCanvas {...SHADOW} scale={scale} draw={shadow} />
            </div>
          )}
          <div
            key={`boss-${beat}`}
            className={`absolute ${step.kind === "hit" ? "fx-hurt [--recoil:5%]" : step.kind === "counter" ? "fx-lunge-back" : ""}`}
            style={place(foe)}
          >
            <PixelCanvas {...BOSS} scale={scale} fps={FPS} still={step.kind === "won" ? 30 : step.kind === "hit" ? IMPACT + 3 : 0} frames={step.kind === "won" ? 24 : undefined} draw={step.kind === "hit" ? draws.hit : step.kind === "won" ? draws.faint : draws.idle} />
          </div>
          <div key={`hero-${beat}`} className={`absolute ${step.kind === "counter" ? "fx-hurt [--recoil:-14%]" : ""}`} style={place(hero)}>
            <PixelCanvas {...HERO} scale={scale} fps={FPS} still={step.kind === "hit" ? 8 : step.kind === "counter" ? IMPACT + 3 : 0} draw={heroes[step.kind]} />
          </div>
          {(hasPet || (hatching && step.kind === "won")) && (
            <div key={`pet-${hatching ? "egg" : beat}`} className="absolute" style={place(hatching ? { left: hero.left + 54, bottom: hero.bottom } : pet)}>
              <PixelCanvas {...DRAGON} scale={scale} fps={FPS} still={hatching ? 60 : 0} draw={hatching ? drawHatching : attacking ? petAttack : petIdle} />
            </div>
          )}
          {step.kind === "won" && !hatching && (
            <div className="fx-reward absolute" style={place({ left: hero.left + 8, bottom: hero.bottom + 68 })}>
              <span className="block" style={{ "--s": scale } as React.CSSProperties}><Item id={region.item} /></span>
            </div>
          )}
          {effect && (
            <div key={`fx-${beat}`} aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 motion-reduce:hidden">
              <PixelCanvas {...scene} scale={scale} fps={FX.fps} frames={hasPet ? PET.end : FX.end} draw={effect} />
            </div>
          )}
        </div>
        {step.kind === "hit" && (
          <span key={`damage-${beat}`} aria-hidden="true" className="fx-damage absolute z-10 -translate-x-1/2 text-6xl font-bold text-white [text-shadow:4px_4px_0_#160b28]" style={place({ left: foe.left + 84, bottom: foe.bottom + 100 })}>
            -{Math.round(100 / total)}
          </span>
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
              {/* No celular o painel encolhe, para o item e o ovo do dragão aparecerem na cena. */}
              <div>
                <h2 className="text-[2rem] leading-tight font-bold max-sm:text-[1.6rem] text-[#ffe08a]">{t("defeated", { boss: name })}</h2>
                <div className="mt-1 flex items-center gap-3">
                  <Item id={region.item} className="[--s:1.5]" />
                  <p>
                    <span className="block text-[#8fe04a]">{t("reward", { item: boss.reward.name[locale] })}</span>
                    <span className="max-sm:hidden">{boss.reward.text[locale]}</span>
                  </p>
                </div>
                <p className="mt-2 max-w-[70ch] text-pretty text-[#d9b3ff]">{(boss.story ?? chapterFor(job.id)?.text)?.[locale]}</p>
              </div>
              <div className="flex flex-wrap gap-4">
                <button type="button" ref={focusHere} onClick={onLeave} className="pixel-btn">{t("back")}</button>
                {project && (
                  <Link href={projectUrl(project.slug, locale)} className="pixel-btn pixel-btn-ghost">{project.title[locale]}</Link>
                )}
                <Link href={jobUrl(job.id, locale)} className={`pixel-btn pixel-btn-ghost ${project ? "max-sm:hidden" : ""}`}>{t("experience")}</Link>
              </div>
            </>
          ) : (
            <>
              <p aria-live="polite">
                {text}
                {hasPet && action && <span className="block text-[#ffb627]">{t(attacking ? "petHit" : "petGuard", { pet: t("petName") })}</span>}
              </p>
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
