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
  const deckRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const total = TIMELINE_MILESTONES.length;
  const sprintDay = RUN_SHEET_DAYS[0];

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % total);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        deck,
        { opacity: 0, y: 42 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: deck,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, deck);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <SubpageHero
        surface="teal"
        motif="truck"
        label={`Timeline · ${EVENT_META.name}`}
        title={"Every stage\nof the run"}
        badgeText="'27"
        sub={`Key dates from Round 01 (${EVENT_META.date}) and Finale Lineup (${EVENT_META.shortlistDate}) through the ${EVENT_META.hours}-hour final sprint on ${EVENT_META.finaleDate} at ${EVENT_META.venue}.`}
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
            <a href="#run-sheet" className="btn-ghost border-[var(--cream)] text-[var(--cream)]">
              8-hour run sheet
            </a>
            <TransitionLink
              href={EVENT_META.guidelinesUrl}
              className="btn-ghost border-[var(--cream)] text-[var(--cream)]"
            >
              {EVENT_META.guidelinesLabel} →
            </TransitionLink>
          </>
        }
      />

      {/* Roadmap Milestones — 3D Coverflow Showcase */}
      <section className="relative overflow-x-clip py-16 sm:py-24">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              label="Roadmap"
              title={"From kickoff\nto finish line"}
              sub="Select or swipe between phases to explore every stage leading up to demo day."
            />

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous round"
                className="grid h-12 w-12 place-items-center rounded-xl border-2 border-[var(--charcoal)] bg-[var(--paper)] text-base font-black text-[var(--charcoal)] shadow-[3px_3px_0_0_var(--charcoal)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                ←
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next round"
                className="grid h-12 w-12 place-items-center rounded-xl border-2 border-[var(--charcoal)] bg-[var(--mustard)] text-base font-black text-[var(--charcoal)] shadow-[3px_3px_0_0_var(--charcoal)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                →
              </button>
            </div>
          </div>

          {/* Railway Route Selector Tabs */}
          <div className="mt-10 flex flex-wrap items-center gap-3">
            {TIMELINE_MILESTONES.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={item.phase}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-current={active ? "step" : undefined}
                  className={`flex items-center gap-2.5 rounded-xl border-2 border-[var(--charcoal)] px-4 py-2 transition-all duration-200 ${
                    active
                      ? "bg-[var(--charcoal)] text-[var(--cream)] shadow-[4px_4px_0_0_var(--vermilion)]"
                      : "bg-[var(--paper)] text-[var(--charcoal)] shadow-[2px_2px_0_0_var(--charcoal)] hover:-translate-y-0.5"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-[var(--charcoal)]"
                    style={{ background: item.accent }}
                  />
                  <span className="label text-[11px]">{item.phase}</span>
                  <span className="text-xs font-extrabold opacity-85">
                    · {item.date}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 3D Perspective Coverflow Deck */}
          <div
            ref={deckRef}
            className="relative mt-10 select-none py-4 [perspective:1400px] sm:mt-14"
            onPointerDown={(e) => {
              dragStartX.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (dragStartX.current === null) return;
              const delta = e.clientX - dragStartX.current;
              dragStartX.current = null;
              if (Math.abs(delta) > 48) {
                if (delta < 0) goNext();
                else goPrev();
              }
            }}
          >
            <div className="grid place-items-center [transform-style:preserve-3d]">
              {TIMELINE_MILESTONES.map((item, idx) => {
                const rawDiff = (idx - activeIdx + total) % total;
                const diff = rawDiff === 2 ? -1 : rawDiff; // -1 (left), 0 (center), +1 (right)
                const isCenter = diff === 0;

                const transform =
                  diff === 0
                    ? "translate3d(0%, 0px, 0px) rotateY(0deg) scale(1)"
                    : diff === -1
                      ? "translate3d(-56%, 0px, -140px) rotateY(16deg) scale(0.86)"
                      : "translate3d(56%, 0px, -140px) rotateY(-16deg) scale(0.86)";

                return (
                  <button
                    key={item.phase}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-pressed={isCenter}
                    aria-label={`${item.phase}: ${item.title}`}
                    data-cursor={isCenter ? "Active" : "Focus"}
                    className={`col-start-1 row-start-1 w-[88%] max-w-[600px] text-left transition-all duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isCenter
                        ? "z-30 cursor-default"
                        : "z-20 cursor-pointer hover:brightness-[0.98]"
                    }`}
                    style={{
                      transform,
                      opacity: isCenter ? 1 : 0.88,
                      filter: isCenter ? "none" : "saturate(0.85)",
                    }}
                  >
                    <div
                      className={`relative overflow-hidden rounded-[28px] border-[3px] border-[var(--ink)] p-6 transition-shadow duration-500 sm:p-9 ${
                        isCenter
                          ? "bg-[var(--paper)] shadow-[0_14px_0_0_var(--ink)]"
                          : "bg-[var(--cream)] shadow-[0_8px_0_0_var(--ink)]"
                      }`}
                    >
                      {/* Top Accent Strip */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-2"
                        style={{ background: item.accent }}
                      />

                      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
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

                      <h3 className="mt-5 font-display text-2xl !normal-case tracking-tight sm:text-3xl">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-base font-medium leading-relaxed text-[var(--ink)]/90 sm:text-[17px]">
                        {item.desc}
                      </p>

                      <div className="mt-6 rounded-2xl border-2 border-[var(--ink)]/15 bg-[var(--cream)]/80 p-4 sm:p-5">
                        <span className="label block text-[11px] text-[var(--crimson)]">
                          {item.backTitle}
                        </span>
                        <ul className="mt-2.5 space-y-1.5 text-sm font-semibold text-[var(--ink)]/90 sm:text-[15px]">
                          {item.checklist.map((point) => (
                            <li key={point} className="flex items-start gap-2">
                              <span className="text-[var(--crimson)]">✦</span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed On-Site Run Sheet — Railway Timetable Board */}
      <section
        id="run-sheet"
        className="relative border-y-2 border-[var(--charcoal)] bg-[var(--paper)] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label={`Round 02 · ${EVENT_META.venue}`}
            title={"The 8-hour\nrun sheet"}
          />

          <div className="mt-8 inline-block rounded-2xl border-[2.5px] border-[var(--charcoal)] bg-[var(--teal)] px-6 py-3.5 text-[var(--cream)] shadow-[5px_5px_0_0_var(--charcoal)]">
            <span className="label block text-[11px] text-[var(--mustard)]">
              {sprintDay.date}
            </span>
            <span className="mt-1 block font-display text-3xl leading-none">
              {sprintDay.tab}
            </span>
          </div>

          <div className="mt-8 overflow-hidden rounded-[22px] border-[2.5px] border-[var(--charcoal)] bg-[var(--cream)] shadow-[6px_6px_0_0_var(--charcoal)]">
            {sprintDay.events.map((ev) => (
              <div
                key={ev.title}
                className="row-flood group grid gap-3 px-5 py-5 sm:grid-cols-[120px_0.85fr_1.4fr] sm:items-baseline"
                style={{ "--flood": "#087E83" } as CSSProperties}
              >
                <span className="text-sm font-extrabold text-[var(--vermilion)] group-hover:text-[var(--mustard)]">
                  {ev.step}
                </span>
                <h4 className="font-display text-2xl !normal-case leading-none tracking-tight">
                  {ev.title}
                </h4>
                <p className="text-base font-medium leading-relaxed text-[var(--ink-muted)] group-hover:text-[var(--cream)]">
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
