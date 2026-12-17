import Script from "next/script";
import { parseGaMeasurementId, parseMetaPixelId } from "@/lib/analytics/ids";

// GA4 e Meta Pixel, cada um só se o ID estiver definido (e válido) no build.
// Sem nenhum dos dois, não renderiza nada e a página não faz requisição a terceiros.
export default function AnalyticsProvider() {
  const ga = parseGaMeasurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
  const pixel = parseMetaPixelId(process.env.NEXT_PUBLIC_META_PIXEL_ID);
  if (!ga && !pixel) return null;

  return (
    <>
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
