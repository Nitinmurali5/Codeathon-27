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

export default function EventPage() {
  return (
    <>
      <SubpageHero
        label={`The Event · ${EVENT_META.name}`}
        title={"The rules\nof the run"}
        sub={`Four domains, fresh-build guidelines, eligibility, and prizes for teams of ${EVENT_META.teamSize} at ${EVENT_META.venue}.`}
        actions={
          <>
            <a
              href={EVENT_META.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-chunky bg-[var(--sun)] text-[var(--ink)]"
            >
              {EVENT_META.registerLabel} ↗
            </a>
            <a href="#guidelines" className="btn-ghost text-[var(--ink)]">
              Read the guidelines
            </a>
            <TransitionLink
              href="/timeline"
              className="btn-ghost text-[var(--ink)]"
            >
              View timeline →
            </TransitionLink>
          </>
        }
      />

      <TracksSection id="tracks" />

      {/* Submission & Build Guidelines */}
      <section id="guidelines" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Guidelines & Deliverables"
            title={"Read before\nyou build"}
            sub="Submit a compulsory PDF pitch deck (code repository optional) for Round 01. No pre-existing code is permitted during the 8-hour final sprint."
          />

          <h3 className="mt-14 font-display text-2xl sm:text-3xl">
            Submission &amp; Build Rules
          </h3>
          <div className="mt-4 border-b-2 border-[var(--ink)]/15">
            {GUIDELINES_DATA.patterns.map((p) => (
              <div
                key={p.num}
                className="row-flood group grid grid-cols-[48px_1fr] items-start gap-4 px-3 py-5 sm:grid-cols-[72px_0.9fr_1.4fr_auto]"
                style={{ "--flood": "var(--crimson)" } as CSSProperties}
              >
                <span className="font-display text-lg text-[var(--crimson)] group-hover:text-[var(--sun)]">
                  {p.num}
                </span>
                <h4 className="font-display text-lg !normal-case tracking-tight sm:text-xl">
                  {p.title}
                </h4>
                <p className="col-span-2 text-base font-medium leading-relaxed text-[var(--ink)]/90 group-hover:text-[var(--cream)] sm:col-span-1">
                  {p.body}
                </p>
                {p.tag && (
                  <span className="label rounded-full border border-current/35 px-3 py-1 text-[11px]">
                    {p.tag}
                  </span>
                )}
              </div>
            ))}
          </div>

          <h3 className="mt-16 font-display text-2xl sm:text-3xl">
            Submission Deliverables
          </h3>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {GUIDELINES_DATA.submissions.map((sub) => (
              <div key={sub.tier} className="stk bg-[var(--paper)] p-7">
                <span className="label text-xs text-[var(--crimson)]">{sub.tier}</span>
                <p className="mt-3 text-base font-medium leading-relaxed text-[var(--ink)]/90">
                  {sub.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility & Fine Print */}
      <section className="relative py-20 sm:py-28">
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
            {ELIGIBILITY_RULES.map((rule) => (
              <div
                key={rule.tag}
                className="stk flex flex-col justify-between bg-[var(--paper)] p-6"
              >
                <div>
                  <span className="label text-xs text-[var(--crimson)]">
                    {rule.tag}
                  </span>
                  <h3 className="mt-3 font-display text-xl !normal-case leading-snug">
                    {rule.title}
                  </h3>
                </div>
                <p className="mt-4 text-base font-medium leading-relaxed text-[var(--ink)]/90">
                  {rule.body}
                </p>
              </div>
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
