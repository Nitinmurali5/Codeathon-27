"use client";

import { useState } from "react";
import { RevealBlock } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { TransitionLink } from "@/components/PageTransition";
import { BONUS_TRACKS, TRACKS, TRACK_DOMAINS } from "@/lib/eventData";
import { SignboardPanel } from "@/components/desi/DesiMotifs";

export default function TracksSection({ id = "tracks" }: { id?: string }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const currentDomain = TRACK_DOMAINS[activeIdx];
  const currentTrack =
    TRACKS.find((t) => t.domainId === currentDomain.id) ?? TRACKS[0];

  return (
    <section
      id={id}
      className="band-teal band-pad relative border-y-2 border-[var(--charcoal)]"
    >
      <div
        aria-hidden="true"
        className="desi-halftone-light pointer-events-none absolute bottom-0 left-0 h-56 w-56 opacity-35"
      />
      <div className="relative z-10 mx-auto max-w-[1180px] px-5 sm:px-10">
        <SectionHeading
          dark
          variant="poster"
          align="center"
          label="Choose your lane"
          title={"Where bold ideas\nturn into builds."}
          sub="Select an innovation track below to shape your challenge for CODEATHON'27."
        />

        <div
          role="tablist"
          aria-label="Event domains"
          className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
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
                className={`group relative rounded-[6px] border-2 border-[var(--charcoal)] p-4 text-left transition-colors duration-200 ${
                  selected
                    ? "bg-[var(--mustard)] text-[var(--charcoal)]"
                    : "bg-[var(--teal-deep)] text-[var(--cream)] hover:bg-[var(--charcoal)]"
                }`}
              >
                <span
                  className={`label inline-block text-[10px] ${
                    selected ? "text-[var(--vermilion)]" : "text-[var(--mustard)]"
                  }`}
                >
                  ◆ Domain {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="mt-1.5 block font-display text-2xl leading-[0.95] !normal-case tracking-tight">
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
          className="mt-6"
          style={{
            animation: "rowIn 0.45s both cubic-bezier(.22,1,.36,1)",
          }}
        >
          <SignboardPanel bg="var(--cream)" accentBar={currentDomain.color} className="p-6 sm:p-9">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <span className="label text-[var(--vermilion)]">
                  Domain {String(currentTrack.order).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-[clamp(32px,4.5vw,60px)] leading-[0.9] text-[var(--charcoal)]">
                  {currentTrack.name}
                </h3>
              </div>
              {currentTrack.partner && (
                <span className="label text-[var(--ink-muted)]">
                  With {currentTrack.partner}
                </span>
              )}
            </div>

            <p className="mt-4 max-w-3xl text-base font-semibold leading-relaxed text-[var(--charcoal)] sm:text-[17px]">
              {currentTrack.tagline}
            </p>
            <p className="mt-2 max-w-3xl text-base font-medium leading-relaxed text-[var(--ink-muted)]">
              {currentDomain.blurb}
            </p>

            <div className="mt-7 flex flex-wrap gap-3 border-t-2 border-dashed border-[var(--charcoal)]/20 pt-6">
              <TransitionLink
                href="/event#guidelines"
                className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
              >
                Round 01 guidelines →
              </TransitionLink>
              <TransitionLink
                href="/timeline"
                className="btn-ghost border-[var(--charcoal)] text-[var(--charcoal)]"
              >
                View timeline
              </TransitionLink>
            </div>
          </SignboardPanel>
        </div>

        {BONUS_TRACKS.length > 0 && (
          <RevealBlock
            group
            variant="pop"
            stagger={0.1}
            className="mt-9 flex flex-wrap justify-center gap-5"
          >
            {BONUS_TRACKS.map((bonus) => (
              <div
                key={bonus.title}
                className="group flex max-w-md items-center gap-4 rounded-[6px] border-2 border-[var(--charcoal)] bg-[var(--cream)] p-4"
              >
                <span
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-[4px] border-2 border-[var(--charcoal)] font-display text-3xl text-[var(--charcoal)] transition-transform duration-300 group-hover:rotate-6"
                  style={{ background: bonus.bg }}
                >
                  {bonus.symbol}
                </span>
                <div>
                  <span className="label text-[10px] text-[var(--vermilion)]">
                    {bonus.badge}
                  </span>
                  <h4 className="mt-0.5 font-display text-2xl leading-none text-[var(--charcoal)]">
                    {bonus.title}
                  </h4>
                  <p className="mt-1.5 text-sm font-medium leading-snug text-[var(--ink-muted)]">
                    {bonus.body}
                  </p>
                </div>
              </div>
            ))}
          </RevealBlock>
        )}
      </div>
    </section>
  );
}
