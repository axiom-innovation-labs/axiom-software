"use client";

import { trackCtaClick, trackSocialClick, type SocialNetwork } from "@/lib/analytics/track";

type Tracking =
  | { cta: { buttonLocation: string; planType?: string }; social?: { network: SocialNetwork; buttonLocation: string } }
  | { cta?: { buttonLocation: string; planType?: string }; social: { network: SocialNetwork; buttonLocation: string } };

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
        if (social) trackSocialClick(social.network, social.buttonLocation);
        onClick?.(e);
      }}
    />
  );
}
