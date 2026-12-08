"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion, RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import { EVENT_META } from "@/lib/eventData";

gsap.registerPlugin(ScrollTrigger);

export default function ClosingCtaSection({
  title = "Build the future",
}: {
  title?: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el || prefersReducedMotion()) return;
    const words = el.querySelectorAll(".fc-word");
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: "top 95%",
        end: "top 60%",
        scrub: 0.6,
      },
    });
    tl.fromTo(
      words,
      { yPercent: 95, rotate: (i: number) => (i % 2 ? 8 : -8) },
      { yPercent: 0, rotate: 0, stagger: 0.1, ease: "none" }
    );

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [title]);

  return (
    <section className="band-cream band-pad relative flex flex-col justify-end overflow-hidden">
      <div
        aria-hidden="true"
        className="desi-halftone pointer-events-none absolute inset-x-0 top-0 h-44 opacity-35"
      />
      <div className="relative mx-auto flex max-w-[1300px] flex-col items-center px-5 text-center">
        <span className="desi-sticker bg-[var(--mustard)] text-[var(--charcoal)]">
          ◆ {EVENT_META.name} · {EVENT_META.hashtag}
        </span>

        <h2
          ref={headingRef}
          className="mt-5 font-display text-[clamp(48px,8.5vw,132px)] leading-[0.84] tracking-[0.01em] text-[var(--charcoal)]"
        >
          {title.split(" ").map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="mr-[0.2em] inline-block overflow-x-visible overflow-y-clip pb-[0.08em] pt-[0.04em] align-bottom last:mr-0"
            >
              <span
                className={`fc-word inline-block ${
                  idx === 2 ? "text-[var(--vermilion)]" : ""
                }`}
              >
                {word}
              </span>
            </span>
          ))}
        </h2>

        <p className="mt-5 max-w-2xl text-base font-medium leading-relaxed text-[var(--ink-muted)] sm:text-xl">
          Round 01 runs online {EVENT_META.date} (Finale Lineup{" "}
          {EVENT_META.shortlistDate}). Teams of {EVENT_META.teamSizeDetail} meet at{" "}
          {EVENT_META.venue} on {EVENT_META.finaleDate} for an{" "}
          {EVENT_META.hours}-hour sprint.
        </p>

        <p className="mt-3 max-w-2xl rounded-lg border border-[var(--vermilion)]/35 bg-[var(--vermilion)]/10 px-4 py-2 text-xs font-extrabold text-[var(--vermilion-deep)] sm:text-sm">
          Important: {EVENT_META.eligibilityRule} {EVENT_META.thiranPassRule}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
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
          <TransitionLink
            href={EVENT_META.guidelinesUrl}
            className="btn-ghost border-[var(--charcoal)] bg-[var(--paper)] text-[var(--charcoal)]"
          >
            {EVENT_META.guidelinesLabel} →
          </TransitionLink>
        </div>

        <RevealBlock variant="pop" delay={0.1} className="mt-9 w-full max-w-4xl">
          <div className="overflow-hidden rounded-[8px] border-2 border-[var(--charcoal)] bg-[var(--vermilion)] p-2.5 sm:p-3.5">
            <div className="overflow-hidden rounded-[4px] border-2 border-[var(--charcoal)] bg-[var(--paper)]">
              <img
                src="/images/poster.jpg"
                alt={`${EVENT_META.name} official event poster`}
                className="block h-auto w-full"
              />
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
