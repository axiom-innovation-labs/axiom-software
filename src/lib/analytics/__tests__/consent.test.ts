import { describe, expect, it } from "vitest";

import {
  CONSENT_STORAGE_KEY,
  canLoadTrackers,
  readConsent,
  shouldShowConsentBar,
  writeConsent,
  type ConsentStorage,
} from "../consent";

function memoryStorage(initial: Record<string, string> = {}): ConsentStorage {
  const data = new Map(Object.entries(initial));
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const broken: ConsentStorage = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("blocked");
  },
};

describe("consentimento LGPD", () => {
  it("sem escolha salva devolve null", () => {
    expect(readConsent(memoryStorage())).toBeNull();
    expect(readConsent(null)).toBeNull();
  });

  it("grava e lê granted/denied", () => {
    const s = memoryStorage();
    expect(writeConsent(s, "granted")).toBe(true);
    expect(readConsent(s)).toBe("granted");
    writeConsent(s, "denied");
    expect(readConsent(s)).toBe("denied");
  });

  it("ignora valor inválido", () => {
    expect(readConsent(memoryStorage({ [CONSENT_STORAGE_KEY]: "yes" }))).toBeNull();
  });

  it("storage bloqueado não quebra", () => {
    expect(readConsent(broken)).toBeNull();
    expect(writeConsent(broken, "granted")).toBe(false);
    expect(writeConsent(null, "granted")).toBe(false);
  });

  it("trackers só com granted", () => {
    expect(canLoadTrackers("granted")).toBe(true);
    expect(canLoadTrackers("denied")).toBe(false);
    expect(canLoadTrackers(null)).toBe(false);
  });

  it("banner só quando há tracker e ninguém decidiu", () => {
    expect(shouldShowConsentBar(null, true)).toBe(true);
    expect(shouldShowConsentBar(null, false)).toBe(false);
    expect(shouldShowConsentBar("denied", true)).toBe(false);
    expect(shouldShowConsentBar("granted", true)).toBe(false);
  });
});
