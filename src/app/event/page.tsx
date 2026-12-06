"use client";

import type { CSSProperties } from "react";
import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import { RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import TracksSection from "@/components/sections/TracksSection";
import PrizesSection from "@/components/sections/PrizesSection";
import FaqSection from "@/components/sections/FaqSection";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import {
  ELIGIBILITY_RULES,
  EVENT_META,
  GUIDELINES_DATA,
} from "@/lib/eventData";
import {
  RetroTicket,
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
        sub={`Four domains, fresh-build guidelines, eligibility, and prizes for teams of ${EVENT_META.teamSize} at ${EVENT_META.venue}.`}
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
            <a href="#guidelines" className="btn-ghost border-[var(--charcoal)] text-[var(--charcoal)]">
              Read the guidelines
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

      {/* Submission & Build Guidelines */}
      <section id="guidelines" className="relative bg-[var(--cream)] py-20 sm:py-28">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Guidelines & Deliverables"
            title={"Read before\nyou build"}
            sub="Submit a compulsory PDF pitch deck (code repository optional) for Round 01. No pre-existing code is permitted during the 8-hour final sprint."
          />

          <h3 className="mt-14 font-display text-3xl text-[var(--charcoal)] sm:text-4xl">
            Submission &amp; Build Rules
          </h3>
          <div className="mt-4 overflow-hidden rounded-[22px] border-[2.5px] border-[var(--charcoal)] bg-[var(--paper)] shadow-[6px_6px_0_0_var(--charcoal)]">
            {GUIDELINES_DATA.patterns.map((p) => (
              <div
                key={p.num}
                className="row-flood group grid grid-cols-[48px_1fr] items-start gap-4 px-5 py-5 sm:grid-cols-[72px_0.9fr_1.4fr_auto]"
                style={{ "--flood": "#D93828" } as CSSProperties}
              >
                <span className="font-display text-2xl leading-none text-[var(--vermilion)] group-hover:text-[var(--mustard)]">
                  {p.num}
                </span>
                <h4 className="font-display text-2xl !normal-case leading-none tracking-tight">
                  {p.title}
                </h4>
                <p className="col-span-2 text-base font-medium leading-relaxed text-[var(--ink-muted)] group-hover:text-[var(--cream)] sm:col-span-1">
                  {p.body}
                </p>
                {p.tag && (
                  <span className="label rounded-full border-2 border-current/40 px-3 py-1 text-[10px]">
                    {p.tag}
                  </span>
                )}
              </div>
            ))}
          </div>

          <h3 className="mt-16 font-display text-3xl text-[var(--charcoal)] sm:text-4xl">
            Submission Deliverables
          </h3>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {GUIDELINES_DATA.submissions.map((sub, idx) => (
              <RetroTicket
                key={sub.tier}
                stubBg={idx === 0 ? "var(--mustard)" : "var(--teal)"}
                stubText={idx === 0 ? "var(--charcoal)" : "var(--cream)"}
                stub={
                  <span className="font-display text-2xl leading-none">
                    0{idx + 1}
                    <br />
                    <span className="text-xs font-sans font-extrabold tracking-widest uppercase">
                      Stage
                    </span>
                  </span>
                }
              >
                <span className="label text-xs text-[var(--vermilion)]">{sub.tier}</span>
                <p className="mt-3 text-base font-semibold leading-relaxed text-[var(--charcoal)]">
                  {sub.body}
                </p>
              </RetroTicket>
            ))}
          </div>
        </div>
      </section>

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
