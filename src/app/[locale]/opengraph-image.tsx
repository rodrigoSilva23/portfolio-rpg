import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { routing, type Locale } from "@/i18n/routing";
import { profile } from "@/lib/content";

export const alt = profile.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  // Fundo gerado por scripts/draw-journey.mjs.
  const art = await readFile(join(process.cwd(), "src/assets/og.png"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "flex-start", justifyContent: "center", color: "#ffffff" }}>
        <img src={`data:image/png;base64,${art}`} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "#1b0f3a", border: "8px solid #ffffff", padding: "26px 44px", marginTop: 44 }}>
          <div style={{ fontSize: 58, fontWeight: 700, color: "#ffe08a" }}>{profile.name}</div>
          <div style={{ fontSize: 32, marginTop: 8, color: "#d9b3ff" }}>{profile.role[locale]}</div>
        </div>
      </div>
    ),
    size,
  );
}
