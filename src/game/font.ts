import localFont from "next/font/local";

/** Fonte pixelada, carregada só nas telas do modo RPG. */
export const pixelFont = localFont({
  src: "../../node_modules/@fontsource/vt323/files/vt323-latin-400-normal.woff2",
  weight: "400",
  display: "swap",
});
