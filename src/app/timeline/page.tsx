"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import { prefersReducedMotion } from "@/components/MotionPrimitives";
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
  const [flipped, setFlipped] = useState<number | null>(null);
  const sprintDay = RUN_SHEET_DAYS[0];

  useEffect(() => {
    const container = milestonesRef.current;
    const fill = railFillRef.current;
    if (!container || !fill || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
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

      // Unique per-card entrance & node animation for the 3 timeline phases
      gsap.fromTo(
        ".timeline-card-0",
        { opacity: 0, x: -56, rotate: -1.5 },
        {
          opacity: 1,
          x: 0,
          rotate: 0,
          duration: 0.8,
          ease: "back.out(1.35)",
          clearProps: "transform",
          scrollTrigger: { trigger: ".timeline-card-0", start: "top 92%", once: true },
        }
      );

      gsap.fromTo(
        ".timeline-card-1",
        { opacity: 0, y: 48, scale: 0.94, rotateX: 12 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: ".timeline-card-1", start: "top 92%", once: true },
        }
      );

      gsap.fromTo(
        ".timeline-card-2",
        { opacity: 0, x: 56, rotate: 1.5 },
        {
          opacity: 1,
          x: 0,
          rotate: 0,
          duration: 0.85,
          ease: "back.out(1.4)",
          clearProps: "transform",
          scrollTrigger: { trigger: ".timeline-card-2", start: "top 92%", once: true },
        }
      );

      gsap.fromTo(
        ".timeline-node",
        { scale: 0, rotate: -45 },
        {
          scale: 1,
          rotate: 0,
          stagger: 0.16,
          duration: 0.55,
          ease: "back.out(2.2)",
          clearProps: "transform",
          scrollTrigger: { trigger: container, start: "top 90%", once: true },
        }
      );

      // Subtle continuous breathing accent on the three timeline dots
      gsap.to(".timeline-pulse", {
        scale: 1.9,
        opacity: 0,
        duration: 1.8,
        stagger: 0.45,
        repeat: -1,
        ease: "power2.out",
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <SubpageHero
        label={`Timeline · ${EVENT_META.name}`}
        title={"Every stage\nof the run"}
        badgeText="'27"
        sub={`Key dates from Round 01 (${EVENT_META.date}) and Shortlist (${EVENT_META.shortlistDate}) through the ${EVENT_META.hours}-hour final sprint on ${EVENT_META.finaleDate} at ${EVENT_META.venue}.`}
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
              8-hour run sheet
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
      <section className="relative overflow-x-clip py-16 sm:py-24">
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

            <div className="space-y-8 [perspective:1000px]">
              {TIMELINE_MILESTONES.map((item, idx) => {
                const isFlipped = flipped === idx;
                return (
                  <div
                    key={item.phase}
                    className={`timeline-card-${idx} group relative`}
                  >
                    <span
                      aria-hidden="true"
                      className="timeline-node absolute -left-[29px] top-7 grid h-5 w-5 place-items-center rounded-full border-2 border-[var(--ink)] transition-transform duration-300 group-hover:scale-125 sm:-left-[45px]"
                      style={{ background: item.accent }}
                    >
                      <span
                        className="timeline-pulse absolute inset-0 rounded-full"
                        style={{ background: item.accent }}
                      />
                    </span>

                    <button
                      type="button"
                      aria-pressed={isFlipped}
                      aria-label={`${item.title} — hover or tap to flip for checklist`}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") setFlipped(idx);
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") setFlipped(null);
                      }}
                      onClick={() => setFlipped(isFlipped ? null : idx)}
                      className="perspective block w-full cursor-pointer text-left"
                    >
                      <div
                        className="preserve-3d relative grid transition-transform duration-[750ms] ease-[cubic-bezier(.34,1.56,.64,1)]"
                        style={{
                          transform: `rotateX(${isFlipped ? 180 : 0}deg)`,
                        }}
                      >
                        {/* Front face */}
                        <div className="backface-hidden stk relative col-start-1 row-start-1 overflow-hidden bg-[var(--paper)] p-6 sm:p-8">
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1.5 origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100"
                            style={{ background: item.accent }}
                          />

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <span
                                className="label rounded-full px-3.5 py-1 text-[11px] text-[var(--ink)]"
                                style={{ background: item.accent }}
                              >
                                {item.phase}
                              </span>
                              <span className="label text-xs text-[var(--ink)]/85">
                                {item.mode}
                              </span>
                            </div>
                            <span className="font-mono text-sm font-bold text-[var(--crimson)]">
                              {item.date}
                            </span>
                          </div>

                          <h3 className="mt-4 font-display text-2xl !normal-case tracking-tight sm:text-3xl">
                            {item.title}
                          </h3>
                          <p className="mt-2.5 max-w-2xl text-base font-medium leading-relaxed text-[var(--ink)]/90 sm:text-[17px]">
                            {item.desc}
                          </p>

                          <span className="label mt-4 inline-flex items-center gap-1.5 text-[11px] text-[var(--crimson)]">
                            Hover / tap to flip ↻
                          </span>
                        </div>

                        {/* Back face */}
                        <div
                          className="backface-hidden stk relative col-start-1 row-start-1 flex flex-col justify-center overflow-hidden bg-[var(--navy)] p-6 text-[var(--cream)] sm:p-8"
                          style={{ transform: "rotateX(180deg)" }}
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1.5"
                            style={{ background: item.accent }}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span
                              className="label rounded-full px-3.5 py-1 text-[11px] text-[var(--ink)]"
                              style={{ background: item.accent }}
                            >
                              {item.backTitle}
                            </span>
                            <span className="font-mono text-sm font-bold text-[var(--sun)]">
                              {item.date}
                            </span>
                          </div>
                          <ul className="mt-4 space-y-2.5 text-base font-medium text-[var(--cream)]/95">
                            {item.checklist.map((point) => (
                              <li key={point} className="flex items-start gap-2.5">
                                <span className="text-[var(--sun)]">✦</span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed On-Site Run Sheet */}
      <section id="run-sheet" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label={`Round 02 · ${EVENT_META.venue}`}
            title={"The 8-hour\nrun sheet"}
          />

          <div className="mt-8 inline-block rounded-2xl border-2 border-[var(--ink)] bg-[var(--ink)] px-5 py-3 text-[var(--cream)]">
            <span className="label block text-[11px] text-[var(--sun)]">
              {sprintDay.date}
            </span>
            <span className="mt-1 block font-display text-lg">
              {sprintDay.tab}
            </span>
          </div>

          <div className="mt-8 border-b-2 border-[var(--ink)]/15">
            {sprintDay.events.map((ev) => (
              <div
                key={ev.title}
                className="row-flood group grid gap-3 px-3 py-5 sm:grid-cols-[120px_0.85fr_1.4fr] sm:items-baseline"
                style={{ "--flood": "var(--navy)" } as CSSProperties}
              >
                <span className="font-mono text-sm font-bold text-[var(--crimson)] group-hover:text-[var(--sun)]">
                  {ev.step}
                </span>
                <h4 className="font-display text-lg !normal-case tracking-tight sm:text-xl">
                  {ev.title}
                </h4>
                <p className="text-base font-medium leading-relaxed text-[var(--ink)]/90 group-hover:text-[var(--cream)]">
                  {ev.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ClosingCtaSection />
    </>
  );
}
