"use client";

import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import { RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import GalleryDomeSection from "@/components/sections/GalleryDomeSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import { EVENT_META, HALL_OF_FAME, PAST_EDITIONS } from "@/lib/eventData";

export default function PastEditionsPage() {
  return (
    <>
      <SubpageHero
        label={`Legacy · ${EVENT_META.name}`}
        title={"Built across\neditions"}
        badgeText="ARC"
        sub={`See the milestones, winning builds, and builder energy that shaped ${EVENT_META.name}.`}
        actions={
          <>
            <TransitionLink
              href="/problem-statements"
              className="btn-chunky bg-[var(--sun)] text-[var(--ink)]"
            >
              Browse PS Vault →
            </TransitionLink>
            <TransitionLink
              href="/event"
              className="btn-ghost text-[var(--ink)]"
            >
              See 2.7 rules
            </TransitionLink>
          </>
        }
      />

      {/* Past Editions Archive */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Archive"
            title={"Recent\neditions"}
          />

          <div className="mt-12 space-y-8">
            {PAST_EDITIONS.map((ed) => (
              <RevealBlock
                key={ed.edition}
                className="stk bg-[var(--paper)] p-7 sm:p-10"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--ink)]/15 pb-6">
                  <div>
                    <span className="label text-[var(--crimson)]">
                      {ed.year}
                    </span>
                    <h3 className="mt-1 font-display text-3xl sm:text-4xl">
                      {ed.edition}
                    </h3>
                  </div>
                  <p className="font-mono text-xs text-[var(--ink)]/65">
                    {ed.tagline}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
                  {ed.stats.map((st) => (
                    <div key={st.label}>
                      <div className="font-display text-2xl text-[var(--ink)] sm:text-3xl">
                        {st.value}
                      </div>
                      <div className="label mt-1 text-[10px] text-[var(--ink)]/60">
                        {st.label}
                      </div>
                    </div>
                  ))}
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Hall of Fame */}
      <section className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Hall of Fame"
            title={"Winning\nbuilds"}
          />

          <RevealBlock
            group
            stagger={0.08}
            className="mt-12 grid gap-6 md:grid-cols-2"
          >
            {HALL_OF_FAME.map((proj) => (
              <div
                key={proj.name}
                className="stk flex flex-col justify-between bg-[var(--paper)] p-7 sm:p-9"
              >
                <div>
                  <span
                    className="label inline-block rounded-full px-3 py-1 text-[10px] text-[var(--cream)]"
                    style={{ background: proj.accent }}
                  >
                    {proj.edition}
                  </span>
                  <h3 className="mt-5 font-display text-2xl !normal-case tracking-tight sm:text-3xl">
                    {proj.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink)]/75">
                    {proj.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--ink)]/15 pt-4">
                  <span className="label text-[10px] text-[var(--ink)]/60">
                    {proj.team}
                  </span>
                  <span className="font-mono text-xs text-[var(--crimson)]">
                    [PROJECT LINK ↗]
                  </span>
                </div>
              </div>
            ))}
          </RevealBlock>
        </div>
      </section>

      <GalleryDomeSection />
      <TestimonialsSection />
      <ClosingCtaSection />
    </>
  );
}
