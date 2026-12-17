import { parseGaMeasurementId, parseMetaPixelId } from "@/lib/analytics/ids";

import { AnalyticsConsent } from "./AnalyticsConsent";

// GA4 e Meta Pixel, cada um só se o ID estiver definido (e válido) no build, e
// só depois do consentimento LGPD (AnalyticsConsent). Sem IDs, não renderiza
// nada e a página não faz requisição a terceiros.
export default function AnalyticsProvider() {
  const ga = parseGaMeasurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
  const pixel = parseMetaPixelId(process.env.NEXT_PUBLIC_META_PIXEL_ID);
  if (!ga && !pixel) return null;
  return <AnalyticsConsent gaMeasurementId={ga} metaPixelId={pixel} />;
}
