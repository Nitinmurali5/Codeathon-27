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
    <section className="relative flex flex-col justify-end overflow-hidden py-24 sm:py-32">
      <div className="relative mx-auto flex max-w-[1300px] flex-col items-center px-5 text-center">
        <span className="label rounded-full border border-[var(--ink)]/20 bg-[var(--paper)] px-4 py-1.5 text-[var(--ink)]">
          {EVENT_META.name} · {EVENT_META.hashtag}
        </span>

        <h2
          ref={headingRef}
          className="mt-8 font-display text-[clamp(36px,7vw,108px)] leading-[0.96] tracking-[-0.04em]"
        >
          {title.split(" ").map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="mr-[0.2em] inline-block overflow-x-visible overflow-y-clip pb-[0.08em] pt-[0.04em] align-bottom last:mr-0"
            >
              <span
                className={`fc-word inline-block ${
                  idx === 2 ? "text-[var(--crimson)]" : ""
                }`}
              >
                {word}
              </span>
            </span>
          ))}
        </h2>

        <p className="mt-8 max-w-xl text-base font-medium leading-relaxed text-[var(--ink)]/90 sm:text-xl">
          Round 01 runs online {EVENT_META.date} (Finale Lineup {EVENT_META.shortlistDate}).
          Teams of {EVENT_META.teamSize} meet at {EVENT_META.venue} on{" "}
          {EVENT_META.finaleDate} for an {EVENT_META.hours}-hour sprint.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a
            href={EVENT_META.registerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-chunky bg-[var(--sun)] text-[var(--ink)]"
          >
            {EVENT_META.registerLabel} ↗
          </a>
          <TransitionLink
            href="/event"
            className="btn-ghost text-[var(--ink)]"
          >
            Read the rules →
          </TransitionLink>
        </div>

        <RevealBlock variant="pop" delay={0.1} className="mt-12 w-full max-w-4xl">
          <div className="overflow-hidden rounded-[28px] border-[3px] border-[var(--ink)] bg-[var(--paper)] p-2 shadow-[0_12px_0_0_var(--ink)] sm:p-3">
            <img
              src="/images/poster.jpg"
              alt={`${EVENT_META.name} official event poster`}
              className="block h-auto w-full rounded-[20px]"
            />
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
