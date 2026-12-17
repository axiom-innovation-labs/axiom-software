"use client";

import { trackCtaClick, trackSocialClick, type SocialNetwork } from "@/lib/analytics/track";

type CtaTracking = { buttonLocation: string; planType?: string };
type SocialTracking = { network: SocialNetwork; buttonLocation: string };

// Um clique conta como UM evento: CTA ou social, nunca os dois. Antes o link do
// WhatsApp no Footer mandava cta_founder_click + social_click no mesmo clique.
type Tracking = { cta: CtaTracking; social?: never } | { social: SocialTracking; cta?: never };

// Link com evento de analytics para usar dentro de Server Components (ex.: Footer)
// sem transformar o componente inteiro em client.
export default function TrackedLink({
  cta,
  social,
  onClick,
  ...props
}: Tracking & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...props}
      onClick={(e) => {
        if (cta) trackCtaClick(cta.buttonLocation, cta.planType);
        else if (social) trackSocialClick(social.network, social.buttonLocation);
        onClick?.(e);
      }}
    />
  );
}
