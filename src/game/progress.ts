import { useMemo, useSyncExternalStore } from "react";
import { secretIds, type SecretId } from "./secrets";

const EVENT = "journey-progress";
const memory = new Map<string, string>();

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? "";
  } catch {
    return memory.get(key) ?? ""; // Navegação privada: o progresso vale só para esta visita.
  }
}

function write(key: string, value: string) {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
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

const split = (saved: string) => (saved ? saved.split(",") : []);
/** Lista guardada no navegador; é a mesma enquanto não mudar. */
function useSaved(key: string) {
  const saved = useSyncExternalStore(subscribe, () => read(key), () => "");
  return useMemo(() => split(saved), [saved]);
}

const JOURNEY = "journey";
/** Trabalhos cujos bosses já foram vencidos. */
export function useProgress() {
  const cleared = useSaved(JOURNEY);
  return {
    cleared,
    clear: (jobId: string) => !cleared.includes(jobId) && write(JOURNEY, [...cleared, jobId].join()),
    reset: () => write(JOURNEY, ""),
  };
}

const SECRETS = "journey-secrets";
/** Segredos já achados. Recomeçar a jornada não os apaga. */
export function useSecrets(): SecretId[] {
  const saved = useSaved(SECRETS);
  return useMemo(() => secretIds.filter((id) => saved.includes(id)), [saved]);
}
/** Guarda o achado; devolve se era novo. */
export function findSecret(id: SecretId) {
  const found = split(read(SECRETS));
  if (found.includes(id)) return false;
  write(SECRETS, [...found, id].join());
  return true;
}
