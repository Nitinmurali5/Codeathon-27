"use client";

import { RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";

export default function SponsorCtaSection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-10 lg:px-16">
        <RevealBlock className="grid items-end gap-8 border-t-2 border-[var(--ink)] pt-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <span className="label text-[var(--crimson)]">For brands</span>
            <h3 className="mt-4 font-display text-[clamp(40px,6vw,96px)] leading-[0.9] tracking-[-0.03em]">
              Fuel the{" "}
              <span className="text-[var(--crimson)]">next relay.</span>
            </h3>
            <p className="mt-4 max-w-lg text-base font-medium leading-relaxed text-[var(--ink)]/85">
              [SPONSORSHIP TIERS — Title, Platinum, Gold, Silver, Track, and
              In-Kind partnerships for CODEATHON&apos;27.]
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:justify-end">
            <TransitionLink
              href="/sponsors"
              className="btn-chunky bg-[var(--ink)] text-[var(--cream)]"
            >
              View sponsor deck &amp; tiers →
            </TransitionLink>
            <a
              href="#contact-placeholder"
              onClick={(e) => e.preventDefault()}
              className="btn-ghost text-[var(--ink)]"
            >
              [PARTNER EMAIL]
            </a>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
