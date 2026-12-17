/**
 * Consentimento LGPD para cookies de medição (GA4 + Meta Pixel).
 * A escolha fica no localStorage; sem "granted", nenhum script de terceiro é
 * carregado. Funções puras com storage injetável para dar para testar no Node.
 */
export const CONSENT_STORAGE_KEY = "axiom_consent_v1";

export type ConsentChoice = "granted" | "denied";

export interface ConsentStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Lê a escolha salva. Valor ausente, inválido ou storage bloqueado → null (ainda não decidiu). */
export function readConsent(storage: ConsentStorage | null | undefined): ConsentChoice | null {
  try {
    const value = storage?.getItem(CONSENT_STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

/** Salva a escolha. Devolve false se o storage estiver indisponível (modo privado etc.). */
export function writeConsent(storage: ConsentStorage | null | undefined, choice: ConsentChoice): boolean {
  try {
    if (!storage) return false;
    storage.setItem(CONSENT_STORAGE_KEY, choice);
    return true;
  } catch {
    return false;
  }
}

/** Só carrega os trackers com consentimento explícito. */
export function canLoadTrackers(choice: ConsentChoice | null): boolean {
  return choice === "granted";
}

/** O banner só aparece se houver algo para consentir e a pessoa ainda não decidiu. */
export function shouldShowConsentBar(choice: ConsentChoice | null, hasTrackers: boolean): boolean {
  return hasTrackers && choice === null;
}

/** Acesso seguro ao localStorage do navegador (null no SSR ou se bloqueado). */
export function browserConsentStorage(): ConsentStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
