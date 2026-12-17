import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseGaMeasurementId, parseMetaPixelId } from "../ids";
import {
  SIMULATOR_THROTTLE_MS,
  createThrottle,
  scrubParams,
  trackCtaClick,
  trackEvent,
  trackSimulatorInteract,
  trackSocialClick,
} from "../track";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("trackEvent sem scripts", () => {
  it("é no-op no SSR (sem window)", () => {
    expect(typeof window).toBe("undefined");
    expect(() => trackEvent("cta_founder_click", { plan_type: "contact" })).not.toThrow();
  });

  it("é no-op com window mas sem gtag e fbq", () => {
    vi.stubGlobal("window", {});
    expect(() => trackCtaClick("hero")).not.toThrow();
  });

  it("não derruba a página se o gtag lançar erro", () => {
    vi.stubGlobal("window", { gtag: () => { throw new Error("boom"); } });
    expect(() => trackEvent("x")).not.toThrow();
  });
});

describe("trackEvent com gtag e fbq", () => {
  let gtag: ReturnType<typeof vi.fn>;
  let fbq: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    gtag = vi.fn();
    fbq = vi.fn();
    vi.stubGlobal("window", { gtag, fbq });
  });

  it("envia ao GA4 e espelha no Pixel com app_name", () => {
    trackSocialClick("linkedin", "footer");
    const params = { network: "linkedin", button_location: "footer", app_name: "axiom" };
    expect(gtag).toHaveBeenCalledWith("event", "social_click", params);
    expect(fbq).toHaveBeenCalledWith("trackCustom", "social_click", params);
    expect(fbq).not.toHaveBeenCalledWith("track", "InitiateCheckout");
  });

  it("cta_founder_click também dispara InitiateCheckout", () => {
    trackCtaClick("problems");
    const params = { plan_type: "contact", button_location: "problems", app_name: "axiom" };
    expect(gtag).toHaveBeenCalledWith("event", "cta_founder_click", params);
    expect(fbq).toHaveBeenCalledWith("trackCustom", "cta_founder_click", params);
    expect(fbq).toHaveBeenCalledWith("track", "InitiateCheckout");
  });

  it("app_name não pode ser sobrescrito", () => {
    trackEvent("x", { app_name: "outro" });
    expect(gtag).toHaveBeenCalledWith("event", "x", { app_name: "axiom" });
  });

  it("descarta PII antes de enviar", () => {
    trackEvent("x", { email: "a@b.com", note: "fale com a@b.com", tel: "81 99453-2077", phone_hint: "x", ok: "sim", n: 3 });
    expect(gtag).toHaveBeenCalledWith("event", "x", { ok: "sim", n: 3, app_name: "axiom" });
  });

  it("simulator_interact: no máximo 1 por action a cada ~2s", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-13T12:00:00Z"));
    trackSimulatorInteract("pause");
    trackSimulatorInteract("pause");
    trackSimulatorInteract("resume"); // outra action não é bloqueada
    expect(gtag).toHaveBeenCalledTimes(2);
    expect(gtag).toHaveBeenCalledWith("event", "simulator_interact", { simulator: "live_ops", action: "pause", app_name: "axiom" });

    vi.advanceTimersByTime(SIMULATOR_THROTTLE_MS - 1);
    trackSimulatorInteract("pause");
    expect(gtag).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(1);
    trackSimulatorInteract("pause");
    expect(gtag).toHaveBeenCalledTimes(3);
  });
});

describe("createThrottle", () => {
  it("libera a chave de novo depois do intervalo", () => {
    let t = 0;
    const allow = createThrottle(2000, () => t);
    expect(allow("a")).toBe(true);
    expect(allow("a")).toBe(false);
    expect(allow("b")).toBe(true);
    t = 1999;
    expect(allow("a")).toBe(false);
    t = 2000;
    expect(allow("a")).toBe(true);
  });
});

describe("scrubParams", () => {
  it("mantém só primitivos e corta strings longas", () => {
    const out = scrubParams({ a: "x".repeat(150), b: true, c: undefined });
    expect(out).toEqual({ a: "x".repeat(100), b: true });
  });
});

describe("IDs dos scripts", () => {
  it("aceita só formatos válidos (entram em script inline)", () => {
    expect(parseGaMeasurementId(" g-ab12cd34ef ")).toBe("G-AB12CD34EF");
    expect(parseGaMeasurementId("UA-1234-1")).toBeNull();
    expect(parseGaMeasurementId("G-1');alert(1);('")).toBeNull();
    expect(parseGaMeasurementId(undefined)).toBeNull();
    expect(parseMetaPixelId("123456789012345")).toBe("123456789012345");
    expect(parseMetaPixelId("12a")).toBeNull();
    expect(parseMetaPixelId("")).toBeNull();
  });
});
