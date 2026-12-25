import { SkillsSession } from "@/types/skills";

const LEARNING_STORAGE_KEY = "learning_preferences_session_v2";

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: SkillsSession | null = null;

function notifyListeners(): void {
  cachedRaw = undefined;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeLearningSession(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LEARNING_STORAGE_KEY) {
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

export function getServerLearningSnapshot(): SkillsSession | null {
  return null;
}

export function loadLearningSession(): SkillsSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LEARNING_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    if (!raw) {
      cachedSession = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<SkillsSession>;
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

export function saveLearningSession(session: SkillsSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(session));
    notifyListeners();
  } catch {
    // Storage unavailable; continue in memory.
  }
}

export function clearLearningSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEARNING_STORAGE_KEY);
    notifyListeners();
  } catch {
    // Ignore storage removal errors.
  }
}
