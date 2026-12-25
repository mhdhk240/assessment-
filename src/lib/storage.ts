import { AssessmentSession } from "@/types/assessment";

const STORAGE_KEY = "personal_assessment_session_v1";

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: AssessmentSession | null = null;

function notifyListeners(): void {
  cachedRaw = undefined;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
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

export function getServerSessionSnapshot(): AssessmentSession | null {
  return null;
}

export function loadSession(): AssessmentSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSession;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedSession = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<AssessmentSession>;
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

export function saveSession(session: AssessmentSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    notifyListeners();
  } catch {
    // Storage may be unavailable or full; assessment continues in memory.
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    notifyListeners();
  } catch {
    // Ignore storage removal errors.
  }
}
