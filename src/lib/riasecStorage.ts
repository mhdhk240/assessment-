import { RiasecSession } from "@/types/riasec";

const RIASEC_STORAGE_KEY = "riasec_assessment_session_v2";

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: RiasecSession | null = null;

function notifyListeners(): void {
  cachedRaw = undefined;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeRiasecSession(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === RIASEC_STORAGE_KEY) {
        cachedRaw = undefined;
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

export function getServerRiasecSnapshot(): RiasecSession | null {
  return null;
}

export function loadRiasecSession(): RiasecSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RIASEC_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    if (!raw) {
      cachedSession = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<RiasecSession>;
    if (
      !parsed ||
      typeof parsed.referenceId !== "string" ||
      typeof parsed.currentIndex !== "number" ||
      typeof parsed.answers !== "object" ||
      parsed.answers === null
    ) {
      cachedSession = null;
      return null;
    }
    cachedSession = {
      referenceId: parsed.referenceId,
      startedAt:
        typeof parsed.startedAt === "string"
          ? parsed.startedAt
          : new Date().toISOString(),
      completedAt:
        typeof parsed.completedAt === "string" ? parsed.completedAt : undefined,
      currentIndex: parsed.currentIndex,
      answers: parsed.answers,
    };
    return cachedSession;
  } catch {
    cachedRaw = undefined;
    cachedSession = null;
    return null;
  }
}

export function saveRiasecSession(session: RiasecSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RIASEC_STORAGE_KEY, JSON.stringify(session));
    notifyListeners();
  } catch {
    // Storage unavailable; continue in memory.
  }
}

export function clearRiasecSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RIASEC_STORAGE_KEY);
    notifyListeners();
  } catch {
    // Ignore storage removal errors.
  }
}
