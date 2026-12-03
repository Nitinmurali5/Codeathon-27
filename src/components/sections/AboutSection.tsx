"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ParallaxWrap,
  RevealBlock,
  prefersReducedMotion,
} from "@/components/MotionPrimitives";
import { ABOUT_COPY, EVENT_META } from "@/lib/eventData";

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
    <div className="-mb-2 mt-4 w-full select-none overflow-hidden" data-cursor="Drag">
      <svg
        viewBox="0 0 1440 180"
        className="block w-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: "pan-y" }}
      >
        <text
          ref={measureRef}
          className="font-display"
          style={{ fontSize: 50, visibility: "hidden" }}
        >
          {text}
        </text>
        <defs>
          <path
            id={`curve-${pathId}`}
            d={`M-100,${90 - curve * 0.4} Q520,${90 + curve * 0.75} 1440,${90 - curve * 0.4}`}
            fill="none"
          />
        </defs>
        <text
          className="font-display"
          style={{ fontSize: 50, fill: color, letterSpacing: "-0.02em" }}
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
      { opacity: 0.35, y: 6 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.06,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          end: "top 42%",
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
    <p
      ref={ref}
      className="font-display text-[clamp(22px,2.8vw,40px)] !normal-case !leading-[1.18] !tracking-[-0.025em]"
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
      <CurvedMarquee text={`${EVENT_META.hashtag} ✦ Code bold, launch fast ✦ `} />

      <div className="mx-auto max-w-[1500px] px-5 pb-24 sm:px-10 sm:pb-32 lg:px-16">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <RevealBlock variant="pop">
              <span className="label inline-flex items-center gap-2 rounded-full bg-[var(--sun)] px-3.5 py-1.5 text-[var(--ink)]">
                <span className="h-2 w-2 rounded-full bg-[var(--ink)]" />
                What is CODEATHON&apos;27?
              </span>
            </RevealBlock>
            <div className="mt-7">
              <ScrubWords text={ABOUT_COPY.headline} />
            </div>
          </div>

          <div className="relative lg:col-span-5 lg:pt-4">
            <ParallaxWrap speed={0.25}>
              <div className="relative mx-auto aspect-square w-full max-w-[320px]">
                <div className="absolute inset-[6%] rounded-full bg-[var(--crimson)]" />
                <div className="spin-slow absolute inset-[6%] rounded-full border-2 border-dashed border-[var(--sun)]/55" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-[var(--cream)]">
                  <span className="label text-[10px] text-[var(--cream)]/80">
                    Hosted by
                  </span>
                  <div className="bob mt-3 grid h-20 w-20 place-items-center rounded-full border-2 border-[var(--sun)] bg-[#15060b] shadow-[0_6px_0_0_var(--sun)]">
                    <span className="font-display text-xl text-[var(--sun)]">
                      &apos;27
                    </span>
                  </div>
                  <span className="mt-3.5 max-w-[240px] font-display text-xs leading-snug tracking-tight sm:text-[13px]">
                    {EVENT_META.organizer}
                  </span>
                </div>
              </div>
            </ParallaxWrap>

            <RevealBlock className="mt-6">
              <h3 className="font-display text-lg leading-snug sm:text-xl">
                {ABOUT_COPY.organizerTitle}
              </h3>
              <p className="mt-3 text-base font-medium leading-relaxed text-[var(--ink)]/90">
                {ABOUT_COPY.organizerBio}
              </p>
              <p className="label mt-4 text-[var(--crimson)]">
                {EVENT_META.date} · {EVENT_META.finaleDate} · {EVENT_META.venue}
              </p>
            </RevealBlock>
          </div>
        </div>
      </div>
    </section>
  );
}
