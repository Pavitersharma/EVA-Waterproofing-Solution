export type ConsentStatus = "accepted" | "essential" | "unset";

const CONSENT_STORAGE_KEY = "eva_cookie_consent";
const CONSENT_CHANGE_EVENT = "eva:consent-change";
const CONSENT_OPEN_EVENT = "eva:open-consent";

let memoryConsent: ConsentStatus = "unset";

function parseConsentValue(raw: string | null): ConsentStatus {
  if (raw === "accepted" || raw === "essential") {
    return raw;
  }
  return "unset";
}

export function getConsentStatus(): ConsentStatus {
  if (typeof window === "undefined") {
    return "unset";
  }

  try {
    const stored = parseConsentValue(window.localStorage.getItem(CONSENT_STORAGE_KEY));
    if (stored !== "unset") {
      memoryConsent = stored;
      return stored;
    }
  } catch {
    // Fallback to in-memory consent when storage is restricted.
  }

  return memoryConsent;
}

export function hasMarketingConsent(): boolean {
  return getConsentStatus() !== "essential";
}

export function setMarketingConsent(accepted: boolean): void {
  const nextStatus: ConsentStatus = accepted ? "accepted" : "essential";
  memoryConsent = nextStatus;

  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, nextStatus);
  } catch {
    // Ignore storage errors in restricted environments.
  }

  window.dispatchEvent(
    new CustomEvent<ConsentStatus>(CONSENT_CHANGE_EVENT, { detail: nextStatus }),
  );
}

export function openConsentPreferences(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

export function subscribeToConsentChange(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === CONSENT_STORAGE_KEY) {
      listener();
    }
  };

  window.addEventListener(CONSENT_CHANGE_EVENT, listener);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function subscribeToOpenConsentPreferences(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener(CONSENT_OPEN_EVENT, listener);
  return () => {
    window.removeEventListener(CONSENT_OPEN_EVENT, listener);
  };
}
