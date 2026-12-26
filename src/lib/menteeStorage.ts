const MENTEE_NAME_KEY = "mentee_name_v1";

const listeners = new Set<() => void>();
let cachedName: string | undefined;

function notify(): void {
  cachedName = undefined;
  for (const l of listeners) l();
}

export function subscribeMenteeName(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === MENTEE_NAME_KEY) {
        cachedName = undefined;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    listeners.delete(listener);
  };
}

export function getServerMenteeName(): string {
  return "";
}

export function loadMenteeName(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.localStorage.getItem(MENTEE_NAME_KEY) ?? "";
    if (raw === cachedName) return cachedName;
    cachedName = raw;
    return raw;
  } catch {
    return "";
  }
}

export function saveMenteeName(name: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MENTEE_NAME_KEY, name.trim());
    notify();
  } catch {
    // Ignore storage errors
  }
}
