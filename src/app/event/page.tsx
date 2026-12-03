"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import {
  CountUp,
  RevealBlock,
  prefersReducedMotion,
} from "@/components/MotionPrimitives";
import TracksSection from "@/components/sections/TracksSection";
import PrizesSection from "@/components/sections/PrizesSection";
import FaqSection from "@/components/sections/FaqSection";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import {
  ELIGIBILITY_RULES,
  EVENT_META,
  GUIDELINES_DATA,
  JUDGING_WEIGHTS,
  RELAY_STAGES,
  RUN_SHEET_DAYS,
} from "@/lib/eventData";

gsap.registerPlugin(ScrollTrigger);

export default function EventPage() {
  const formatRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const runnerPinRef = useRef<HTMLDivElement>(null);
  const judgeBarsRef = useRef<HTMLDivElement>(null);

  const [guideTab, setGuideTab] = useState(0);
  const [dayIdx, setDayIdx] = useState(0);

  useEffect(() => {
    const section = formatRef.current;
    const bar = progressBarRef.current;
    const pin = runnerPinRef.current;
    if (!section || !bar || !pin || prefersReducedMotion()) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top 65%",
        end: "bottom 75%",
        scrub: 0.6,
      },
    });
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0).fromTo(
      pin,
      { left: "0%" },
      { left: "96%", ease: "none" },
      0
    );

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, []);

  useEffect(() => {
    const el = judgeBarsRef.current;
    if (!el || prefersReducedMotion()) return;
    const fills = el.querySelectorAll<HTMLElement>("[data-bar-fill]");
    gsap.set(fills, { scaleX: 0 });
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 82%",
      once: true,
      onEnter: () => {
        gsap.to(fills, {
          scaleX: 1,
          duration: 1.1,
          stagger: 0.1,
          ease: "expo.out",
        });
      },
    });
    return () => trigger.kill();
  }, []);

  return (
    <>
      <SubpageHero
        label={`The Event · ${EVENT_META.name}`}
        title={"The rules\nof the run"}
        sub={`Two rounds, one baton. Start online in teams of ${EVENT_META.teamSize} on ${EVENT_META.date}, then finish with a ${EVENT_META.hours}-hour sprint at ${EVENT_META.venue}.`}
        actions={
          <>
            <a
              href="#register-placeholder"
              onClick={(e) => e.preventDefault()}
              className="btn-chunky bg-[var(--sun)] text-[var(--ink)]"
            >
              {EVENT_META.registerLabel} ↗
            </a>
            <a href="#guidelines" className="btn-ghost text-[var(--ink)]">
              Read the guidelines
            </a>
            <a href="#format" className="btn-ghost text-[var(--ink)]">
              See the format
            </a>
          </>
        }
      />

      {/* Scroll-linked Relay Format Section */}
      <section
        id="format"
        ref={formatRef}
        className="relative py-20 sm:py-28"
      >
        <div className="mx-auto grid max-w-[1500px] gap-12 px-5 sm:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:px-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              label="The format"
              title={"How the\nrelay runs"}
              sub={`Round 01 filters the boldest ideas online; Round 02 brings ${EVENT_META.shortlist} squads on site for ${EVENT_META.hours} hours.`}
            />
          </div>

          <div className="space-y-12">
            {RELAY_STAGES.map((stage) => (
              <RevealBlock
                key={stage.id}
                className="relative rounded-3xl border-2 border-[var(--ink)] bg-[var(--paper)] p-7 sm:p-10"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-4 select-none font-display text-[84px] leading-none text-transparent sm:text-[116px]"
                  style={{ WebkitTextStroke: "2px rgba(21,6,11,0.16)" }}
                >
                  {stage.num}
                </span>

                <span className="label inline-block rounded-full bg-[var(--crimson)] px-3 py-1 text-[10px] text-[var(--cream)]">
                  {stage.badge}
                </span>
                <h3 className="mt-5 font-display text-3xl sm:text-4xl">
                  {stage.title}
                </h3>
                <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[var(--ink)]/75">
                  {stage.body}
                </p>

                <div className="mt-6 flex items-baseline gap-3 border-t border-[var(--ink)]/15 pt-4">
                  <span className="font-display text-2xl text-[var(--crimson)]">
                    {stage.stat}
                  </span>
                  <span className="label text-[10px] text-[var(--ink)]/60">
                    {stage.statLabel}
                  </span>
                </div>
              </RevealBlock>
            ))}

            {/* Animated horizontal relay progress bar */}
            <div className="relative pt-4">
              <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--ink)]/15">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left bg-[var(--crimson)]"
                />
              </div>
              <div
                ref={runnerPinRef}
                aria-hidden="true"
                className="absolute top-1 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full border-2 border-[var(--ink)] bg-[var(--sun)] font-mono text-[9px] font-bold"
              >
                →
              </div>
            </div>
          </div>
        </div>
      </section>

      <TracksSection id="tracks" />

      {/* Round 01 Guidelines */}
      <section id="guidelines" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Round 01 · Guidelines"
            title={"Read before\nyou build"}
            sub="[GUIDELINES INTRO — Round 01 submission rules, required design patterns, and starter expectations.]"
          />

          <div className="mt-10 flex flex-wrap gap-3">
            {GUIDELINES_DATA.tabs.map((tab, i) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGuideTab(i)}
                className={`label rounded-full border-2 border-[var(--ink)] px-4 py-2 transition-colors ${
                  guideTab === i
                    ? "bg-[var(--sun)] text-[var(--ink)]"
                    : "bg-[var(--paper)] text-[var(--ink)]/70 hover:text-[var(--ink)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <h3 className="mt-14 font-display text-2xl sm:text-3xl">
            Core Design Patterns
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
                <h4 className="font-display text-lg !normal-case tracking-tight">
                  {p.title}
                </h4>
                <p className="col-span-2 text-sm opacity-75 sm:col-span-1">
                  {p.body}
                </p>
                {p.tag && (
                  <span className="label rounded-full border border-current/30 px-2.5 py-0.5 text-[9px]">
                    {p.tag}
                  </span>
                )}
              </div>
            ))}
          </div>

          <h3 className="mt-16 font-display text-2xl sm:text-3xl">
            How You Are Judged
          </h3>
          <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {GUIDELINES_DATA.rubricSplit.map((r) => (
              <div
                key={r.label}
                className="border-t-2 border-[var(--ink)] pt-4"
              >
                <div className="font-display text-4xl text-[var(--crimson)]">
                  {r.pts}
                </div>
                <div className="label mt-2 text-[10px] text-[var(--ink)]/70">
                  {r.label}
                </div>
              </div>
            ))}
          </div>

          <h3 className="mt-16 font-display text-2xl sm:text-3xl">
            Submission Deliverables
          </h3>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {GUIDELINES_DATA.submissions.map((sub) => (
              <div
                key={sub.tier}
                className="stk bg-[var(--paper)] p-7"
              >
                <span className="label text-[var(--crimson)]">{sub.tier}</span>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink)]/75">
                  {sub.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 30-Hour Schedule Run Sheet */}
      <section id="schedule" className="relative py-24 sm:py-32">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label={`Round 02 · ${EVENT_META.venue}`}
            title={"The 30-hour\nrun sheet"}
          />

          <div className="mt-10 flex flex-wrap gap-3">
            {RUN_SHEET_DAYS.map((day, idx) => (
              <button
                key={day.day}
                type="button"
                onClick={() => setDayIdx(idx)}
                className={`rounded-2xl border-2 border-[var(--ink)] px-5 py-3 text-left transition-colors ${
                  dayIdx === idx
                    ? "bg-[var(--ink)] text-[var(--cream)]"
                    : "bg-[var(--paper)] text-[var(--ink)]"
                }`}
              >
                <span className="label block text-[9px] text-[var(--sun)]">
                  {day.date}
                </span>
                <span className="mt-1 block font-display text-lg">
                  {day.tab}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 border-b-2 border-[var(--ink)]/15">
            {RUN_SHEET_DAYS[dayIdx].events.map((ev) => (
              <div
                key={ev.title}
                className="row-flood group grid gap-3 px-3 py-5 sm:grid-cols-[180px_0.85fr_1.4fr] sm:items-baseline"
                style={{ "--flood": "var(--navy)" } as CSSProperties}
              >
                <span className="font-mono text-xs font-bold text-[var(--crimson)] group-hover:text-[var(--sun)]">
                  {ev.time}
                </span>
                <h4 className="font-display text-lg !normal-case tracking-tight">
                  {ev.title}
                </h4>
                <p className="text-sm opacity-75">{ev.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Judging Weight Bars */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="How we judge"
            title={"What gets\nyou points"}
          />

          <div ref={judgeBarsRef} className="mt-12 space-y-8">
            {JUDGING_WEIGHTS.map((item) => (
              <div
                key={item.title}
                className="grid gap-4 border-b border-[var(--ink)]/15 pb-6 sm:grid-cols-[150px_1fr] sm:items-center"
              >
                <CountUp
                  value={item.pct}
                  suffix="%"
                  className="font-display text-5xl tabular-nums text-[var(--ink)]"
                />
                <div>
                  <h3 className="font-display text-xl !normal-case tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--ink)]/70">
                    {item.body}
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--ink)]/10">
                    <div
                      data-bar-fill
                      className="h-full origin-left rounded-full bg-[var(--crimson)]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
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
                  <span className="label text-[10px] text-[var(--crimson)]">
                    {rule.tag}
                  </span>
                  <h3 className="mt-3 font-display text-xl !normal-case leading-snug">
                    {rule.title}
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--ink)]/70">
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
