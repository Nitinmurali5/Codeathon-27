"use client";

import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import { RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import EventGuidelinesGuide from "@/components/EventGuidelinesGuide";
import TracksSection from "@/components/sections/TracksSection";
import PrizesSection from "@/components/sections/PrizesSection";
import FaqSection from "@/components/sections/FaqSection";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import {
  ELIGIBILITY_RULES,
  EVENT_META,
} from "@/lib/eventData";
import {
  SignboardPanel,
  StreetMetaChip,
} from "@/components/desi/DesiMotifs";

export default function EventPage() {
  const ruleAccents = ["#F4B942", "#087E83", "#D93828", "#E83E8C"];
  return (
    <>
      <SubpageHero
        surface="mustard"
        motif="ticket"
        label={`The Event · ${EVENT_META.name}`}
        title={"The rules\nof the run"}
        sub={`Four domains, official guidelines, Engineering students only, and ₹35,000 in prizes for teams of ${EVENT_META.teamSizeDetail} at ${EVENT_META.venue}.`}
        actions={
          <>
            <a
              href={EVENT_META.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
            >
              {EVENT_META.registerLabel} ↗
            </a>
            <a
              href={EVENT_META.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-chunky bg-[var(--vermilion)] text-[var(--cream)]"
            >
              {EVENT_META.ticketLabel} ↗
            </a>
            <a href="#guidelines" className="btn-ghost border-[var(--charcoal)] text-[var(--charcoal)]">
              {EVENT_META.guidelinesLabel} ↓
            </a>
            <TransitionLink
              href="/timeline"
              className="btn-ghost border-[var(--charcoal)] bg-[var(--paper)] text-[var(--charcoal)]"
            >
              View timeline →
            </TransitionLink>
          </>
        }
      />

      {/* Editorial Stat Strip */}
      <section className="border-b-2 border-[var(--charcoal)] bg-[var(--paper)] py-7">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-5 sm:px-10 lg:px-16">
          <StreetMetaChip label="Round 01" value={EVENT_META.date} accent="var(--vermilion)" />
          <StreetMetaChip label="Shortlist" value={EVENT_META.shortlistDate} accent="var(--rani)" />
          <StreetMetaChip label="Grand Finale" value={EVENT_META.finaleDate} accent="var(--teal)" />
          <StreetMetaChip label="Sprint Clock" value={`${EVENT_META.hours} Hours`} accent="var(--mustard)" />
          <StreetMetaChip label="Squad Size" value={EVENT_META.teamSize} accent="var(--terracotta)" />
        </div>
      </section>

      <TracksSection id="tracks" />

      {/* Organized 10-Section Guidelines & Thiran Pass Guide */}
      <EventGuidelinesGuide />

      {/* Eligibility & Fine Print */}
      <section className="relative border-t-2 border-[var(--charcoal)] bg-[var(--paper)] py-20 sm:py-28">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Who can play"
            title={"The fine print,\nbut fun"}
          />

          <RevealBlock
            group
            stagger={0.08}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {ELIGIBILITY_RULES.map((rule, idx) => (
              <SignboardPanel
                key={rule.tag}
                bg="var(--cream)"
                accentBar={ruleAccents[idx % ruleAccents.length]}
                className="flex flex-col justify-between p-6"
              >
                <div>
                  <span className="label text-xs text-[var(--vermilion)]">
                    {rule.tag}
                  </span>
                  <h3 className="mt-3 font-display text-2xl !normal-case leading-[0.95] text-[var(--charcoal)]">
                    {rule.title}
                  </h3>
                </div>
                <p className="mt-4 text-sm font-semibold leading-relaxed text-[var(--ink-muted)] sm:text-base">
                  {rule.body}
                </p>
              </SignboardPanel>
            ))}
          </RevealBlock>
        </div>
      </section>

      <PrizesSection />
      <FaqSection />
      <ClosingCtaSection title="Ready set go" />
    </>
  );
}
