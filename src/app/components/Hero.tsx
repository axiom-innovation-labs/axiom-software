"use client";

import ShapeGrid from "@/components/vendor/ShapeGrid";
import { trackCtaClick, trackSimulatorInteract } from "@/lib/analytics/track";
import { useMediaQuery } from "@/lib/useMediaQuery";
import BrandConstellation from "./BrandConstellation";
import MagneticButton from "./MagneticButton";

const FACTS = ["6 anos em produção", "CNJ e Sicredi no currículo", "3 produtos próprios"];

export default function Hero() {
  // Fundo animado só no desktop sem reduced motion. No SSR e no celular ele nasce
  // estático (um único desenho do canvas, sem rAF contínuo).
  const wide = useMediaQuery("(min-width: 768px)", false);
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)", true);
  const animate = wide && !reduce;

  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-svh w-full items-center overflow-hidden bg-[#050505]">
      <div aria-hidden className="absolute inset-0 -z-10">
        <ShapeGrid
          shape="square"
          cellSize={56}
          lineWidth={1}
          direction="diagonal"
          speed={0.18}
          lineColor="rgba(255,255,255,0.05)"
          hoverColor="rgba(0,210,255,0.45)"
          hoverFillColor="#00d2ff"
          fillOpacity={0.03}
          radius={1}
          trail={0.45}
          glow={0}
          fade={1}
          clickCascade={false}
          intro={animate}
          paused={!animate}
        />
        {/* vinheta: o grid some nas bordas e atrás do texto */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_70%_45%,transparent_0%,#050505_85%)]" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-5 pb-10 pt-20 md:px-6 md:pb-20 md:pt-28 lg:grid-cols-12 lg:gap-10">
        <div className="hero-enter lg:col-span-7">
          <p style={{ ["--i" as string]: 0 }} className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-cyan md:text-xs md:tracking-[0.3em]">
            AXIOM · engenharia de software com IA
          </p>
          <h1
            id="hero-title"
            style={{ ["--i" as string]: 1 }}
            className="mt-5 max-w-3xl font-display md:mt-6 text-[clamp(2.4rem,5.6vw,4.75rem)] font-bold leading-[1.02] tracking-tight text-white"
          >
            Agentes de IA que operam software em produção.
          </h1>
          <p style={{ ["--i" as string]: 2 }} className="mt-5 max-w-xl text-base md:mt-6 leading-relaxed text-zinc-300 md:text-lg">
            Construímos e rodamos nossos próprios produtos com a mesma engenharia que levamos para a
            sua empresa: agentes que automatizam a operação, cortam custo e são verificados a cada passo.
          </p>
          <div style={{ ["--i" as string]: 3 }} className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-5 md:mt-10">
            <MagneticButton href="https://wa.me/5581994532077" onClick={() => trackCtaClick("hero")}>
              Falar com o CTO
            </MagneticButton>
            <a
              href="#live-ops"
              onClick={() => trackSimulatorInteract("open_from_hero")}
              className="link-underline inline-flex min-h-11 items-center font-display text-sm uppercase tracking-widest text-zinc-300 transition-colors hover:text-white"
            >
              Ver a operação ao vivo ↓
            </a>
          </div>
          <ul
            style={{ ["--i" as string]: 4 }}
            className="mt-8 flex flex-wrap gap-x-6 gap-y-1.5 font-mono md:mt-12 text-xs text-zinc-500"
          >
            {FACTS.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span aria-hidden className="h-px w-3 bg-zinc-600" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-enter lg:col-span-5">
          <div style={{ ["--i" as string]: 5 }}>
            <BrandConstellation />
          </div>
        </div>
      </div>
    </section>
  );
}
