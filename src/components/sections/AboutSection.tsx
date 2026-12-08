"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ParallaxWrap,
  RevealBlock,
  prefersReducedMotion,
} from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import { ABOUT_COPY, EVENT_META } from "@/lib/eventData";
import {
  SignboardPanel,
  StickerBadge,
  StreetMetaChip,
  SunburstBadge,
  TruckArtBorder,
} from "@/components/desi/DesiMotifs";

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
    <section id="about" className="relative overflow-hidden bg-[var(--cream)]">
      <TruckArtBorder />
      <CurvedMarquee text={`${EVENT_META.hashtag} ✦ Code bold, launch fast ✦ `} color="var(--vermilion)" />

      <div className="mx-auto max-w-[1500px] px-5 pb-14 sm:px-10 sm:pb-18 lg:px-16">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <RevealBlock variant="pop">
              <StickerBadge bg="var(--mustard)">
                What is CODEATHON&apos;27?
              </StickerBadge>
            </RevealBlock>
            <div className="mt-5">
              <ScrubWords text={ABOUT_COPY.headline} />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <StreetMetaChip label="Round 01" value={EVENT_META.date} accent="var(--vermilion)" />
              <StreetMetaChip label="Sprint Finale" value={EVENT_META.finaleDate} accent="var(--teal)" />
              <StreetMetaChip label="Team Size" value={EVENT_META.teamSize} accent="var(--mustard)" />
            </div>

            <div className="mt-6 rounded-xl border-2 border-[var(--charcoal)] bg-[var(--vermilion)] p-4 text-[var(--cream)] shadow-[4px_4px_0_0_var(--charcoal)]">
              <span className="label text-[10px] text-[var(--mustard)]">
                ◆ Important Eligibility &amp; Entry Requirement
              </span>
              <p className="mt-1 text-sm font-extrabold leading-snug sm:text-base">
                {EVENT_META.eligibilityRule} {EVENT_META.thiranPassRule}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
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
          </div>

          <div className="relative lg:col-span-5">
            <SignboardPanel bg="var(--paper)" accentBar="var(--vermilion)" className="p-6 sm:p-7">
              <ParallaxWrap speed={0.14}>
                <div className="flex flex-col items-center py-2 text-center">
                  <SunburstBadge
                    size={196}
                    rayColor="#F4B942"
                    ringColor="#D93828"
                    coreBg="#24201E"
                  >
                    <span className="label text-[9px] text-[var(--mustard)]">
                      CODEATHON
                    </span>
                    <span className="mt-0.5 font-display text-5xl leading-none text-[var(--cream)]">
                      &apos;27
                    </span>
                    <span className="mt-1 text-[9px] font-extrabold tracking-[0.16em] text-[var(--mustard)] uppercase">
                      {EVENT_META.hours} HRS
                    </span>
                  </SunburstBadge>
                </div>
              </ParallaxWrap>

              <RevealBlock className="mt-4 border-t border-[var(--charcoal)]/20 pt-4">
                <span className="label block text-[10px] text-[var(--vermilion)]">
                  Hosted by · {EVENT_META.organizer}
                </span>
                <h3 className="mt-1.5 font-display text-2xl leading-none text-[var(--charcoal)] sm:text-3xl">
                  {ABOUT_COPY.organizerTitle}
                </h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--ink-muted)] sm:text-base">
                  {ABOUT_COPY.organizerBio}
                </p>
                <p className="label mt-2.5 text-[var(--vermilion)]">
                  {EVENT_META.date} · {EVENT_META.finaleDate} · {EVENT_META.venue}
                </p>
              </RevealBlock>
            </SignboardPanel>
          </div>
        </div>
      </div>
    </section>
  );
}
