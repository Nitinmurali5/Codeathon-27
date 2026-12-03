"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { TESTIMONIALS } from "@/lib/eventData";

export default function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const current = TESTIMONIALS[index];

  const goTo = useCallback(
    (nextIdx: number) => {
      const target = (nextIdx + TESTIMONIALS.length) % TESTIMONIALS.length;
      const el = quoteRef.current;
      if (!el || prefersReducedMotion()) {
        setIndex(target);
        return;
      }
      gsap.to(el.querySelectorAll(".q-word"), {
        yPercent: -110,
        opacity: 0,
        duration: 0.32,
        stagger: 0.01,
        ease: "power3.in",
        onComplete: () => setIndex(target),
      });
    },
    []
  );

  useEffect(() => {
    const el = quoteRef.current;
    if (!el || prefersReducedMotion()) return;
    gsap.fromTo(
      el.querySelectorAll(".q-word"),
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.65, stagger: 0.018, ease: "expo.out" }
    );
  }, [index]);

  useEffect(() => {
    const timer = setInterval(() => goTo(index + 1), 7000);
    return () => clearInterval(timer);
  }, [index, goTo]);

  return (
    <section className="relative overflow-hidden py-28 sm:py-36">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10">
        <SectionHeading
          align="center"
          label="Participant voices"
          title={"Heard at the\nfinish line"}
        />

        <div className="mt-16 flex flex-col items-center">
          <div className="stk relative w-full max-w-4xl bg-[var(--paper)] px-6 pb-10 pt-12 text-center sm:px-14 sm:pb-14 sm:pt-16">
            <span
              aria-hidden="true"
              className="absolute -top-7 left-6 grid h-14 w-14 place-items-center rounded-full border-[3px] border-[var(--ink)] bg-[var(--crimson)] pt-4 font-display text-5xl leading-none text-[var(--cream)] sm:left-10"
            >
              “
            </span>

            <p
              ref={quoteRef}
              className="relative font-display text-[clamp(22px,2.8vw,42px)] !normal-case !leading-[1.12] tracking-tight"
            >
              {current.quote.split(" ").map((word, wi) => (
                <span
                  key={`${index}-${wi}`}
                  className="inline-block overflow-hidden align-bottom"
                >
                  <span className="q-word inline-block pr-[0.25em]">
                    {word}
                  </span>
                </span>
              ))}
            </p>

            <span
              aria-hidden="true"
              className="absolute -bottom-[15px] left-1/2 h-7 w-7 -translate-x-1/2 rotate-45 border-b-[3px] border-r-[3px] border-[var(--ink)] bg-[var(--paper)]"
            />
          </div>

          <span className="label mt-8 inline-flex items-center gap-2 rounded-full border-2 border-[var(--ink)] px-4 py-2 text-[var(--ink)]">
            <span>{current.author}</span>
            <span className="text-[var(--crimson)]">·</span>
            <span className="text-[var(--ink)]/65">{current.role}</span>
          </span>

          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous review"
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-[var(--ink)] bg-[var(--paper)] font-mono text-sm transition-colors hover:bg-[var(--ink)] hover:text-[var(--cream)]"
            >
              ←
            </button>

            <div className="flex items-center gap-2">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Review ${idx + 1}`}
                  aria-current={idx === index ? "true" : undefined}
                  className={`grid h-8 w-8 place-items-center rounded-full border-2 font-mono text-xs font-bold transition-colors ${
                    idx === index
                      ? "border-[var(--ink)] bg-[var(--sun)] text-[var(--ink)]"
                      : "border-[var(--ink)]/25 text-[var(--ink)]/60 hover:border-[var(--ink)]"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next review"
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-[var(--ink)] bg-[var(--paper)] font-mono text-sm transition-colors hover:bg-[var(--ink)] hover:text-[var(--cream)]"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
