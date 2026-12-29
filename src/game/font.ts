import localFont from "next/font/local";

/** Fonte pixelada dos títulos, menus e botões. Textos longos usam a Archivo, mais fácil de ler. */
export const pixelFont = localFont({
  src: "../../node_modules/@fontsource/vt323/files/vt323-latin-400-normal.woff2",
  variable: "--font-vt323",
  weight: "400",
  display: "swap",
});
