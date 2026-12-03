"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CountUp,
  ParallaxWrap,
  RevealBlock,
  prefersReducedMotion,
} from "@/components/MotionPrimitives";
import { ABOUT_COPY, EVENT_META, PREVIOUS_STATS } from "@/lib/eventData";

gsap.registerPlugin(ScrollTrigger);

function CurvedMarquee({
  text,
  color = "var(--crimson)",
  speed = 0.6,
  curve = 70,
}: {
  text: string;
  color?: string;
  speed?: number;
  curve?: number;
}) {
  const pathId = useId().replace(/:/g, "");
  const textPathRef = useRef<SVGTextPathElement>(null);
  const measureRef = useRef<SVGTextElement>(null);

  useEffect(() => {
    const tp = textPathRef.current;
    const measure = measureRef.current;
    if (!tp || !measure) return;

    const unitLen = measure.getComputedTextLength();
    if (!unitLen) return;

    let offset = -unitLen;
    let vel = speed;
    let dragging = false;
    let prevX = 0;
    let rafId = 0;

    const tick = () => {
      if (!dragging) {
        vel += (speed - vel) * 0.05;
        offset += vel;
      }
      if (offset > 0) offset -= unitLen;
      if (offset < -unitLen) offset += unitLen;
      tp.setAttribute("startOffset", `${offset}px`);
      rafId = requestAnimationFrame(tick);
    };

    if (!prefersReducedMotion()) {
      rafId = requestAnimationFrame(tick);
    }

    const svg = tp.ownerSVGElement;
    if (!svg) return () => cancelAnimationFrame(rafId);

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      svg.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      offset += dx * 1.4;
      vel = dx * 1.4;
    };
    const onUp = () => {
      dragging = false;
    };

    svg.addEventListener("pointerdown", onDown);
    svg.addEventListener("pointermove", onMove);
    svg.addEventListener("pointerup", onUp);
    svg.addEventListener("pointercancel", onUp);

    return () => {
      cancelAnimationFrame(rafId);
      svg.removeEventListener("pointerdown", onDown);
      svg.removeEventListener("pointermove", onMove);
      svg.removeEventListener("pointerup", onUp);
      svg.removeEventListener("pointercancel", onUp);
    };
  }, [speed, text]);

  const repeated = Array(8).fill(text).join("");

  return (
    <div className="-mb-4 mt-4 w-full select-none overflow-hidden" data-cursor="Drag">
      <svg
        viewBox="0 0 1440 220"
        className="block w-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: "pan-y" }}
      >
        <text
          ref={measureRef}
          className="font-display"
          style={{ fontSize: 64, visibility: "hidden" }}
        >
          {text}
        </text>
        <defs>
          <path
            id={`curve-${pathId}`}
            d={`M-100,${110 - curve / 2} Q520,${110 + curve} 1440,${110 - curve / 2}`}
            fill="none"
          />
        </defs>
        <text
          className="font-display"
          style={{ fontSize: 64, fill: color, letterSpacing: "-0.02em" }}
        >
          <textPath ref={textPathRef} href={`#curve-${pathId}`}>
            {repeated}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

function ScrubWords({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const words = el.querySelectorAll(".scrub-word");
    const tween = gsap.fromTo(
      words,
      { opacity: 0.14, y: 6 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.08,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          end: "bottom 45%",
          scrub: 0.8,
        },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <p
      ref={ref}
      className="font-display text-[clamp(28px,4.2vw,64px)] !normal-case !leading-[1.04] !tracking-[-0.03em]"
    >
      {text.split(" ").map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className={`scrub-word mr-[0.25em] inline-block ${
            ABOUT_COPY.highlightWords.has(word) ? "text-[var(--crimson)]" : ""
          }`}
        >
          {word}
        </span>
      ))}
    </p>
  );
}

export default function AboutSection() {
  return (
    <section id="about" className="relative overflow-hidden">
      <CurvedMarquee text={`${EVENT_META.hashtag} ✦ Pass the baton ✦ `} />

      <div className="mx-auto max-w-[1500px] px-5 pb-24 sm:px-10 sm:pb-32 lg:px-16">
        <div className="grid items-start gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <RevealBlock variant="pop">
              <span className="label inline-flex items-center gap-2 rounded-full bg-[var(--sun)] px-3.5 py-1.5 text-[var(--ink)]">
                <span className="h-2 w-2 rounded-full bg-[var(--ink)]" />
                What is Codeathon 2.7?
              </span>
            </RevealBlock>
            <div className="mt-8">
              <ScrubWords text={ABOUT_COPY.headline} />
            </div>
          </div>

          <div className="relative lg:col-span-4 lg:pt-8">
            <ParallaxWrap speed={0.25}>
              <div className="relative mx-auto aspect-square w-full max-w-[360px]">
                <div className="absolute inset-[6%] rounded-full bg-[var(--crimson)]" />
                <div className="spin-slow absolute inset-[6%] rounded-full border-2 border-dashed border-[var(--sun)]/55" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-[var(--cream)]">
                  <span className="label text-[10px] text-[var(--cream)]/75">
                    Hosted by
                  </span>
                  <div className="bob mt-4 grid h-24 w-24 place-items-center rounded-full border-2 border-[var(--sun)] bg-[#15060b] shadow-[0_8px_0_0_var(--sun)]">
                    <span className="font-display text-2xl text-[var(--sun)]">
                      2.7
                    </span>
                  </div>
                  <span className="mt-5 font-display text-lg tracking-tight">
                    {EVENT_META.organizer}
                  </span>
                </div>
              </div>
            </ParallaxWrap>

            <RevealBlock className="mt-6">
              <h3 className="font-display text-2xl">
                {ABOUT_COPY.organizerTitle}
              </h3>
              <p className="mt-3 leading-relaxed text-[var(--ink)]/75">
                {ABOUT_COPY.organizerBio}
              </p>
              <p className="label mt-4 text-[var(--crimson)]">
                [DATE] · [VENUE]
              </p>
            </RevealBlock>
          </div>
        </div>

        <div className="mt-24 sm:mt-32">
          <RevealBlock className="mb-8 flex items-end justify-between gap-4">
            <h3 className="font-display text-[clamp(22px,2.6vw,36px)]">
              Last lap · Previous Edition
            </h3>
            <span className="label hidden text-[var(--ink)]/60 sm:block">
              Numbers that set the pace
            </span>
          </RevealBlock>

          <RevealBlock
            group
            stagger={0.1}
            className="grid grid-cols-2 [container-type:inline-size] lg:grid-cols-4"
          >
            {PREVIOUS_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`group relative border-t-2 border-[var(--ink)] py-6 pr-4 lg:border-l-2 lg:border-t-0 lg:py-2 lg:pl-6 ${
                  idx === 0 ? "lg:border-l-0 lg:pl-0" : ""
                }`}
              >
                <CountUp
                  value={stat.value}
                  suffix={stat.suffix}
                  className="block whitespace-nowrap font-display text-[min(10cqw,80px)] tabular-nums transition-colors duration-300 group-hover:text-[var(--crimson)] lg:text-[min(4.6cqw,80px)]"
                />
                <span className="label mt-3 block text-[var(--ink)]/65">
                  {stat.label}
                </span>
              </div>
            ))}
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
