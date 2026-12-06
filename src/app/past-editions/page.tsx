"use client";

import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import { RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import GalleryDomeSection from "@/components/sections/GalleryDomeSection";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import { EVENT_META, HALL_OF_FAME, PAST_EDITIONS } from "@/lib/eventData";
import { RetroTicket, SignboardPanel } from "@/components/desi/DesiMotifs";

export default function PastEditionsPage() {
  return (
    <>
      <SubpageHero
        surface="charcoal"
        motif="sunburst"
        label={`Legacy · ${EVENT_META.name}`}
        title={"Built across\neditions"}
        badgeText="ARC"
        sub={`See the milestones, winning builds, and builder energy that shaped ${EVENT_META.name}.`}
        actions={
          <>
            <TransitionLink
              href="/event"
              className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
            >
              See &apos;27 rules →
            </TransitionLink>
            <TransitionLink
              href="/timeline"
              className="btn-ghost border-[var(--cream)] text-[var(--cream)]"
            >
              View timeline
            </TransitionLink>
          </>
        }
      />

      {/* Past Editions Archive — Retro Cinema Tickets */}
      <section className="relative bg-[var(--paper)] py-20 sm:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Archive"
            title={"Recent\neditions"}
          />

          <div className="mt-12 space-y-8">
            {PAST_EDITIONS.map((ed, idx) => (
              <RevealBlock key={ed.edition}>
                <RetroTicket
                  stubBg={idx % 2 === 0 ? "var(--vermilion)" : "var(--teal)"}
                  stubText="var(--cream)"
                  stub={
                    <div>
                      <span className="label block text-[10px] text-[var(--mustard)]">
                        {ed.year}
                      </span>
                      <span className="mt-1 block font-display text-3xl leading-none">
                        {ed.edition}
                      </span>
                    </div>
                  }
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-4 border-b-2 border-dashed border-[var(--charcoal)]/20 pb-5">
                    <div>
                      <span className="label text-[var(--vermilion)]">
                        {ed.year}
                      </span>
                      <h3 className="mt-1 font-display text-4xl leading-none text-[var(--charcoal)] sm:text-5xl">
                        {ed.edition}
                      </h3>
                    </div>
                    <p className="text-sm font-bold text-[var(--ink-muted)] sm:text-base">
                      {ed.tagline}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
                    {ed.stats.map((st) => (
                      <div key={st.label}>
                        <div className="font-display text-3xl leading-none text-[var(--charcoal)] sm:text-4xl">
                          {st.value}
                        </div>
                        <div className="label mt-1.5 text-[10px] text-[var(--ink-muted)]">
                          {st.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </RetroTicket>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Hall of Fame — Retro Poster Cards */}
      <section className="relative border-t-2 border-[var(--charcoal)] bg-[var(--cream)] py-20 sm:py-24">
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
              <SignboardPanel
                key={proj.name}
                bg="var(--paper)"
                accentBar={proj.accent}
                className="flex flex-col justify-between p-7 sm:p-9"
              >
                <div>
                  <span
                    className="desi-sticker"
                    style={{ background: proj.accent, color: "var(--cream)" }}
                  >
                    {proj.edition}
                  </span>
                  <h3 className="mt-5 font-display text-3xl !normal-case leading-none tracking-tight text-[var(--charcoal)] sm:text-4xl">
                    {proj.name}
                  </h3>
                  <p className="mt-3 text-base font-medium leading-relaxed text-[var(--ink-muted)]">
                    {proj.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t-2 border-dashed border-[var(--charcoal)]/20 pt-4">
                  <span className="label text-xs text-[var(--charcoal)]">
                    {proj.team}
                  </span>
                  <span className="text-xs font-extrabold tracking-wider text-[var(--vermilion)] uppercase">
                    [PROJECT LINK ↗]
                  </span>
                </div>
              </SignboardPanel>
            ))}
          </RevealBlock>
        </div>
      </section>

      <GalleryDomeSection />
      <ClosingCtaSection />
    </>
  );
}
