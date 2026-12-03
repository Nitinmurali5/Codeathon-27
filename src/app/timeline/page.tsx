"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import { RevealBlock, prefersReducedMotion } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import {
  EVENT_META,
  RUN_SHEET_DAYS,
  TIMELINE_MILESTONES,
} from "@/lib/eventData";

gsap.registerPlugin(ScrollTrigger);

export default function TimelinePage() {
  const milestonesRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const [dayIdx, setDayIdx] = useState(0);

  useEffect(() => {
    const container = milestonesRef.current;
    const fill = railFillRef.current;
    if (!container || !fill || prefersReducedMotion()) return;

    const tween = gsap.fromTo(
      fill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top 70%",
          end: "bottom 75%",
          scrub: 0.6,
        },
      }
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <>
      <SubpageHero
        label={`Timeline · ${EVENT_META.name}`}
        title={"Every stage\nof the run"}
        badgeText="2.7"
        sub={`Key dates from Round 01 registration through the ${EVENT_META.hours}-hour final sprint at ${EVENT_META.venue}.`}
        actions={
          <>
            <a
              href="#register-placeholder"
              onClick={(e) => e.preventDefault()}
              className="btn-chunky bg-[var(--sun)] text-[var(--ink)]"
            >
              {EVENT_META.registerLabel} ↗
            </a>
            <a href="#run-sheet" className="btn-ghost text-[var(--ink)]">
              30-hour run sheet
            </a>
            <TransitionLink
              href="/event"
              className="btn-ghost text-[var(--ink)]"
            >
              Event rules →
            </TransitionLink>
          </>
        }
      />

      {/* Roadmap Milestones */}
      <section className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Roadmap"
            title={"From kickoff\nto finish line"}
            sub="Follow every checkpoint leading up to the final demo stage."
          />

          <div ref={milestonesRef} className="relative mt-14 pl-8 sm:pl-14">
            {/* Vertical progress rail */}
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-3 top-2 w-[3px] rounded-full bg-[var(--ink)]/15 sm:left-5"
            />
            <div
              ref={railFillRef}
              aria-hidden="true"
              className="absolute bottom-2 left-3 top-2 w-[3px] origin-top rounded-full bg-[var(--crimson)] sm:left-5"
            />

            <div className="space-y-8">
              {TIMELINE_MILESTONES.map((item) => (
                <RevealBlock key={item.phase} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-7 grid h-5 w-5 place-items-center rounded-full border-2 border-[var(--ink)] sm:-left-[45px]"
                    style={{ background: item.accent }}
                  />

                  <div className="stk bg-[var(--paper)] p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className="label rounded-full px-3 py-1 text-[10px] text-[var(--ink)]"
                          style={{ background: item.accent }}
                        >
                          {item.phase}
                        </span>
                        <span className="label text-[10px] text-[var(--ink)]/60">
                          {item.mode}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-[var(--crimson)]">
                        {item.date}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-2xl !normal-case tracking-tight sm:text-3xl">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink)]/75 sm:text-base">
                      {item.desc}
                    </p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed On-Site Run Sheet */}
      <section id="run-sheet" className="relative py-20 sm:py-28">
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

      <ClosingCtaSection />
    </>
  );
}
