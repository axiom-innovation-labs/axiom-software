"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";

import { CookieConsentBar } from "./CookieConsentBar";
import {
  browserConsentStorage,
  canLoadTrackers,
  readConsent,
  shouldShowConsentBar,
  writeConsent,
  type ConsentChoice,
} from "@/lib/analytics/consent";

type Props = {
  gaMeasurementId?: string | null;
  metaPixelId?: string | null;
};

/**
 * GA4 e Meta Pixel só entram depois do "Aceitar" (LGPD). Enquanto a pessoa não
 * decide, a barra aparece e nenhum script de terceiro é carregado. Os IDs já
 * chegam validados pelo AnalyticsProvider, então podem ir para o snippet.
 */
// A escolha vem do localStorage via useSyncExternalStore: no SSR e na hidratação
// o valor é "pending" (não renderiza nada); no cliente, lê o storage direto.
// Se o storage estiver bloqueado (modo privado), a escolha vale só nesta aba.
const PENDING = "pending" as const;
const listeners = new Set<() => void>();
let sessionChoice: ConsentChoice | null = null;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}
const getSnapshot = (): ConsentChoice | null => readConsent(browserConsentStorage()) ?? sessionChoice;
const getServerSnapshot = (): typeof PENDING => PENDING;

function decide(next: ConsentChoice) {
  writeConsent(browserConsentStorage(), next);
  sessionChoice = next;
  listeners.forEach((l) => l());
}

export function AnalyticsConsent({ gaMeasurementId, metaPixelId }: Props) {
  const choice = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hasTrackers = Boolean(gaMeasurementId || metaPixelId);

  if (choice === PENDING || !hasTrackers) return null;

  if (shouldShowConsentBar(choice, hasTrackers)) {
    return <CookieConsentBar onAccept={() => decide("granted")} onDecline={() => decide("denied")} />;
  }

  if (!canLoadTrackers(choice)) return null;

  return (
    <>
      {gaMeasurementId && (
        <>
          <Script id="ga4-src" src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaMeasurementId}');`}
          </Script>
        </>
      )}
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
