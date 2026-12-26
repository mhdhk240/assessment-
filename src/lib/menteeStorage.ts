export interface MenteeProfile {
  name: string;
  whatsapp: string;
  instagram: string;
}

const MENTEE_PROFILE_KEY = "mentee_profile_v2";
const LEGACY_NAME_KEY = "mentee_name_v1";

const EMPTY_PROFILE: MenteeProfile = {
  name: "",
  whatsapp: "",
  instagram: "",
};

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedProfile: MenteeProfile = EMPTY_PROFILE;

function notify(): void {
  cachedRaw = undefined;
  for (const l of listeners) l();
}

export function subscribeMenteeProfile(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === MENTEE_PROFILE_KEY || e.key === LEGACY_NAME_KEY) {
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

export function getServerMenteeProfile(): MenteeProfile {
  return EMPTY_PROFILE;
}

export function loadMenteeProfile(): MenteeProfile {
  if (typeof window === "undefined") return EMPTY_PROFILE;
  try {
    const raw = window.localStorage.getItem(MENTEE_PROFILE_KEY);
    if (raw === cachedRaw) return cachedProfile;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MenteeProfile>;
      cachedProfile = {
        name: typeof parsed.name === "string" ? parsed.name : "",
        whatsapp: typeof parsed.whatsapp === "string" ? parsed.whatsapp : "",
        instagram: typeof parsed.instagram === "string" ? parsed.instagram : "",
      };
      return cachedProfile;
    }
    const legacyName = window.localStorage.getItem(LEGACY_NAME_KEY) ?? "";
    cachedProfile = { name: legacyName, whatsapp: "", instagram: "" };
    return cachedProfile;
  } catch {
    return EMPTY_PROFILE;
  }
}

export function saveMenteeProfile(profile: MenteeProfile): void {
  if (typeof window === "undefined") return;
  try {
    const clean: MenteeProfile = {
      name: profile.name.trim(),
      whatsapp: profile.whatsapp.trim(),
      instagram: profile.instagram.trim(),
    };
    window.localStorage.setItem(MENTEE_PROFILE_KEY, JSON.stringify(clean));
    window.localStorage.setItem(LEGACY_NAME_KEY, clean.name);
    notify();
  } catch {
    // Ignore storage errors
  }
}
