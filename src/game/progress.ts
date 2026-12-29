import { useMemo, useSyncExternalStore } from "react";

const KEY = "journey";
const EVENT = "journey-progress";
let memory = "";

function read() {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory; // Navegação privada: o progresso vale só para esta visita.
  }
}

function write(value: string) {
  memory = value;
  try {
    localStorage.setItem(KEY, value);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", notify);
  };
};

/** Trabalhos cujos bosses já foram vencidos, guardados no navegador. */
export function useProgress() {
  const saved = useSyncExternalStore(subscribe, read, () => "");
  const cleared = useMemo(() => (saved ? saved.split(",") : []), [saved]);
  return {
    cleared,
    clear: (jobId: string) => !cleared.includes(jobId) && write([...cleared, jobId].join(",")),
    reset: () => write(""),
  };
}
