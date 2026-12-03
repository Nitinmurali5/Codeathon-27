"use client";

import { useState } from "react";
import { RevealBlock } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { TransitionLink } from "@/components/PageTransition";
import { BONUS_TRACKS, TRACKS, TRACK_DOMAINS } from "@/lib/eventData";

export default function TracksSection({ id = "tracks" }: { id?: string }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const currentDomain = TRACK_DOMAINS[activeIdx];
  const currentTrack =
    TRACKS.find((t) => t.domainId === currentDomain.id) ?? TRACKS[0];

  return (
    <section id={id} className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-[1150px] px-5 sm:px-10">
        <SectionHeading
          align="center"
          label="Choose your lane"
          title={"Four domains.\nBuilt to launch."}
          sub="Pick a domain below to explore its challenge for CODEATHON'27."
        />

        <div
          role="tablist"
          aria-label="Event domains"
          className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {TRACK_DOMAINS.map((domain, idx) => {
            const selected = activeIdx === idx;
            return (
              <button
                key={domain.id}
                id={`tab-${domain.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`panel-${domain.id}`}
                onClick={() => setActiveIdx(idx)}
                onPointerEnter={() => setActiveIdx(idx)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    setActiveIdx((idx + 1) % TRACK_DOMAINS.length);
                  } else if (e.key === "ArrowLeft") {
                    setActiveIdx(
                      (idx - 1 + TRACK_DOMAINS.length) % TRACK_DOMAINS.length
                    );
                  }
                }}
                className={`group relative rounded-2xl border-2 border-[var(--ink)] p-5 text-left transition-all duration-300 ${
                  selected
                    ? "bg-[var(--ink)] text-[var(--cream)] shadow-[0_6px_0_0_var(--crimson)] -translate-y-1"
                    : "bg-[var(--paper)] text-[var(--ink)] hover:-translate-y-0.5"
                }`}
              >
                <span
                  className="label block text-[10px]"
                  style={{ color: selected ? "var(--sun)" : domain.color }}
                >
                  Domain {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="mt-2 block font-display text-base leading-snug !normal-case tracking-tight sm:text-lg">
                  {domain.label}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id={`panel-${currentDomain.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${currentDomain.id}`}
          key={currentDomain.id}
          className="mt-10"
          style={{
            animation: "rowIn 0.55s both cubic-bezier(.22,1,.36,1)",
          }}
        >
          <div className="stk bg-[var(--paper)] p-7 sm:p-10">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <span className="label" style={{ color: currentDomain.color }}>
                  Domain {String(currentTrack.order).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-[clamp(26px,3.6vw,46px)] leading-[0.98]">
                  {currentTrack.name}
                </h3>
              </div>
              {currentTrack.partner && (
                <span className="label text-[var(--ink)]/55">
                  With {currentTrack.partner}
                </span>
              )}
            </div>

            <p className="mt-4 max-w-3xl text-base font-medium leading-relaxed text-[var(--ink)]/90 sm:text-[17px]">
              {currentTrack.tagline}
            </p>
            <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-[var(--ink)]/85">
              {currentDomain.blurb}
            </p>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-[var(--ink)]/15 pt-6">
              <TransitionLink
                href="/event#guidelines"
                className="btn-chunky bg-[var(--sun)] text-[var(--ink)]"
              >
                Round 01 guidelines →
              </TransitionLink>
              <TransitionLink
                href="/timeline"
                className="btn-ghost text-[var(--ink)]"
              >
                View timeline
              </TransitionLink>
            </div>
          </div>
        </div>

        <RevealBlock
          group
          variant="pop"
          stagger={0.1}
          className="mt-14 flex flex-wrap justify-center gap-6"
        >
          {BONUS_TRACKS.map((bonus) => (
            <div
              key={bonus.title}
              className="group flex max-w-md items-center gap-5"
            >
              <span
                className="grid h-24 w-24 shrink-0 place-items-center rounded-full font-display text-3xl text-[var(--ink)] transition-transform duration-700 group-hover:rotate-[360deg]"
                style={{ background: bonus.bg }}
              >
                {bonus.symbol}
              </span>
              <div>
                <span className="label text-[var(--ink)]/80">
                  {bonus.badge}
                </span>
                <h4 className="mt-1 font-display text-xl">{bonus.title}</h4>
                <p className="mt-1.5 text-base font-medium leading-relaxed text-[var(--ink)]/85">
                  {bonus.body}
                </p>
              </div>
            </div>
          ))}
        </RevealBlock>
      </div>
    </section>
  );
}
