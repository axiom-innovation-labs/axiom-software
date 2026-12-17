// Eventos de analytics (GA4 + Meta Pixel). Sem os scripts carregados, ou no SSR,
// toda chamada é no-op. Os params aceitam só valores primitivos e passam por um
// filtro que descarta qualquer coisa com cara de dado pessoal.

export const APP_NAME = "axiom";

export type AnalyticsValue = string | number | boolean;
export type AnalyticsParams = Record<string, AnalyticsValue | undefined>;

type Gtag = (command: "event", name: string, params?: Record<string, AnalyticsValue>) => void;
type Fbq = (command: "track" | "trackCustom", name: string, params?: Record<string, AnalyticsValue>) => void;

declare global {
  interface Window {
    gtag?: Gtag;
    fbq?: Fbq;
    dataLayer?: unknown[];
  }
}

export type SocialNetwork = "instagram" | "youtube" | "linkedin" | "github" | "whatsapp" | "email" | "contact";

/** Nomes de chave que nunca saem do site, mesmo que alguém passe por engano. */
const PII_KEYS = /(^|_)(e-?mail|phone|tel|telefone|whatsapp_number|name|nome|cpf|cnpj|address|endereco|ip|user_id|password|senha)($|_)/i;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const LONG_DIGITS = /\d[\d\s().+-]{7,}\d/; // telefone, CPF, cartão

/** Remove chaves e valores com cara de PII e todo valor que não for primitivo. */
export function scrubParams(params: AnalyticsParams = {}): Record<string, AnalyticsValue> {
  const out: Record<string, AnalyticsValue> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || PII_KEYS.test(key)) continue;
    if (typeof value === "string") {
      if (EMAIL.test(value) || LONG_DIGITS.test(value)) continue;
      out[key] = value.slice(0, 100);
    } else if (typeof value === "number" || typeof value === "boolean") {
      out[key] = value;
    }
  }
  return out;
}

/**
 * Envia o evento ao GA4 e espelha no Meta Pixel como evento custom.
 * `app_name` vai sempre como "axiom". `cta_founder_click` também conta como
 * InitiateCheckout no Pixel.
 */
export function trackEvent(name: string, params: AnalyticsParams = {}): void {
  if (typeof window === "undefined") return;
  const payload = { ...scrubParams(params), app_name: APP_NAME };
  try {
    window.gtag?.("event", name, payload);
    window.fbq?.("trackCustom", name, payload);
    if (name === "cta_founder_click") window.fbq?.("track", "InitiateCheckout");
  } catch {
    // analytics nunca derruba a página
  }
}

/** Throttle por chave: devolve true se a chave pode disparar agora. */
export function createThrottle(ms: number, now: () => number = () => Date.now()) {
  const last = new Map<string, number>();
  return (key: string): boolean => {
    const t = now();
    const prev = last.get(key);
    if (prev !== undefined && t - prev < ms) return false;
    last.set(key, t);
    return true;
  };
}

export const SIMULATOR_THROTTLE_MS = 2000;
const simulatorThrottle = createThrottle(SIMULATOR_THROTTLE_MS);

export function trackCtaClick(buttonLocation: string, planType = "contact"): void {
  trackEvent("cta_founder_click", { plan_type: planType, button_location: buttonLocation });
}

export function trackSocialClick(network: SocialNetwork, buttonLocation: string): void {
  trackEvent("social_click", { network, button_location: buttonLocation });
}

/** No máximo um evento por action a cada ~2s. */
export function trackSimulatorInteract(action: string, simulator = "live_ops"): void {
  if (!simulatorThrottle(`${simulator}:${action}`)) return;
  trackEvent("simulator_interact", { simulator, action });
}
