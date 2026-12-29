import { BOSS } from "@/game/react-boss";
import { HERO } from "@/game/hero";
import { itemIds, type ItemId } from "@/game/items";
import { BOSS_FRAMES, HERO_FRAMES } from "@/game/sheets";

/** Personagens animados só com CSS. Ajuste o tamanho com [--s:2]. São decorativos: o texto fica fora deles. */
type Props = { className?: string };

const sheet = (name: string, { width, height }: typeof HERO, frames: number, time: string) =>
  ({ "--w": width, "--h": height, "--n": frames, "--time": time, backgroundImage: `url("/journey/${name}.png")` }) as React.CSSProperties;

export const HeroSprite = ({ className = "" }: Props) => <span aria-hidden="true" className={`sprite ${className}`} style={sheet("hero", HERO, HERO_FRAMES, "1.8s")} />;

export const BossSprite = ({ skill, className = "" }: Props & { skill: string }) => (
  <span aria-hidden="true" className={`sprite ${className}`} style={sheet(`boss-${skill}`, BOSS, BOSS_FRAMES, "3s")} />
);

export const isItem = (id: string): id is ItemId => itemIds.includes(id as ItemId);
export const Item = ({ id, className = "" }: Props & { id: ItemId }) => (
  <span aria-hidden="true" className={`item ${className}`} style={{ "--at": itemIds.indexOf(id) } as React.CSSProperties} />
);

/** Cenário de batalha de uma parada do mapa (id em map.ts). [--horizon:70%] posiciona o chão e [--zoom:2] amplia. */
export function Scene({ place, className = "", children }: Props & { place: string; children?: React.ReactNode }) {
  return (
    <div className={`scene relative isolate overflow-clip *:relative ${className}`} style={{ "--scene": `url("/journey/arena-${place}.png")` } as React.CSSProperties}>
      {children}
    </div>
  );
}
