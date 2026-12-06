"use client";

import { RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";

export default function SponsorCtaSection() {
  return (
    <section className="band-vermilion band-pad relative border-y-2 border-[var(--charcoal)]">
      <div
        aria-hidden="true"
        className="desi-halftone-light pointer-events-none absolute inset-0 opacity-20"
      />
      <div className="relative z-10 mx-auto max-w-[1500px] px-5 sm:px-10 lg:px-16">
        <RevealBlock className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <span className="desi-sticker bg-[var(--mustard)] text-[var(--charcoal)]">
              For brands
            </span>
            <h3 className="mt-4 font-display text-[clamp(44px,6.5vw,98px)] leading-[0.86] tracking-[0.01em] text-[var(--cream)]">
              Fuel the{" "}
              <span className="text-[var(--mustard)]">next relay.</span>
            </h3>
            <p className="mt-4 max-w-lg text-base font-medium leading-relaxed text-[var(--cream)]/95">
              [SPONSORSHIP TIERS — Title, Platinum, Gold, Silver, Track, and
              In-Kind partnerships for CODEATHON&apos;27.]
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:justify-end">
            <TransitionLink
              href="/sponsors"
              className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
            >
              View sponsor deck &amp; tiers →
            </TransitionLink>
            <a
              href="#contact-placeholder"
              onClick={(e) => e.preventDefault()}
              className="btn-ghost border-[var(--cream)] text-[var(--cream)]"
            >
              [PARTNER EMAIL]
            </a>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
