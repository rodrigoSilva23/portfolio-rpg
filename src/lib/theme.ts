type Theme = "light" | "dark";

export function preferredTheme(): Theme {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem("theme");
  } catch {
    // Sem armazenamento (navegação privada): segue o sistema.
  }
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function toggleTheme() {
  const root = document.documentElement;
  const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // O tema vale só para esta visita.
  }
}
