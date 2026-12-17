"use client";

type Props = {
  onAccept: () => void;
  onDecline: () => void;
};

/**
 * Barra discreta de consentimento LGPD, fixa no rodapé. Só apresenta: quem
 * decide quando mostrar e o que fazer com a escolha é o AnalyticsConsent.
 */
export function CookieConsentBar({ onAccept, onDecline }: Props) {
  return (
    <div
      role="region"
      aria-label="Consentimento de cookies"
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-2xl border p-4 text-sm backdrop-blur-md motion-safe:animate-[consent-in_250ms_cubic-bezier(0.22,1,0.36,1)] sm:inset-x-auto sm:right-4 sm:bottom-4 border-brand-border bg-brand-surface/95 text-white shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)]"
    >
      <p className="leading-relaxed text-zinc-400">
        Usamos cookies de medição (Google Analytics e Meta Pixel) para entender o que funciona na página.
        Nada é ativado sem o seu ok.
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onDecline}
          className="rounded-full border px-4 py-1.5 font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 border-brand-border text-white hover:border-brand-cyan focus-visible:outline-brand-cyan"
        >
          Recusar
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="rounded-full px-4 py-1.5 font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 bg-brand-cyan text-black hover:bg-brand-green focus-visible:outline-brand-cyan"
        >
          Aceitar
        </button>
      </div>
    </div>
  );
}
