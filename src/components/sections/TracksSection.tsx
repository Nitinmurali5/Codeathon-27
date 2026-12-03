"use client";

import { useState, type CSSProperties } from "react";
import { RevealBlock } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { TransitionLink } from "@/components/PageTransition";
import { BONUS_TRACKS, TRACKS, TRACK_DOMAINS } from "@/lib/eventData";

export default function TracksSection({ id = "tracks" }: { id?: string }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const currentDomain = TRACK_DOMAINS[activeIdx];
  const domainTracks = TRACKS.filter((t) => t.domainId === currentDomain.id);

  return (
    <section id={id} className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-[1100px] px-5 sm:px-10">
        <SectionHeading
          align="center"
          label="Choose your lane"
          title={"Two domains.\nFour tracks."}
          sub="Pick a domain, then choose a track inside it. Build across Codeathon 2.7's core challenges or enter the open lane."
        />

        <div
          role="tablist"
          aria-label="Track domains"
          className="mt-14 flex flex-wrap items-end justify-center gap-4 sm:gap-14"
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
                    setActiveIdx((idx - 1 + TRACK_DOMAINS.length) % TRACK_DOMAINS.length);
                  }
                }}
                className="group relative font-display text-[clamp(26px,6.5vw,92px)] leading-none transition-colors duration-500"
                style={{
                  color: selected
                    ? domain.color
                    : "color-mix(in srgb, var(--ink) 22%, transparent)",
                }}
              >
                {domain.label}
                <span
                  className="absolute -bottom-3 left-0 h-[6px] w-full origin-left rounded-full transition-transform duration-500"
                  style={{
                    background: domain.color,
                    transform: `scaleX(${selected ? 1 : 0})`,
                  }}
                />
              </button>
            );
          })}
        </div>

        <div
          id={`panel-${currentDomain.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${currentDomain.id}`}
        >
          <p
            className="mx-auto mt-8 max-w-2xl text-center text-lg font-semibold"
            style={{ color: currentDomain.color }}
          >
            {currentDomain.blurb}
          </p>

          <div key={currentDomain.id} className="mt-12 flex flex-col gap-16">
          {domainTracks.map((track) => (
            <div
              key={track.id}
              style={{
                animation: "rowIn 0.6s both cubic-bezier(.22,1,.36,1)",
              }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <div>
                  <span className="label" style={{ color: track.color }}>
                    {currentDomain.label} · Track{" "}
                    {String(track.order).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 font-display text-[clamp(28px,4vw,52px)] leading-[0.95]">
                    {track.name}
                  </h3>
                </div>
                {track.partner && (
                  <span className="label text-[var(--ink)]/55">
                    With {track.partner}
                  </span>
                )}
              </div>

              <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--ink)]/75">
                {track.tagline}
              </p>

              <span className="label mt-6 block text-[var(--ink)]/45">
                {track.itemsLabel}
              </span>

              <div className="mt-3 border-b-2 border-[var(--ink)]/15">
                {track.items.map((item, idx) => (
                  <div
                    key={`${track.id}-${item.title}-${idx}`}
                    className="row-flood group grid cursor-default grid-cols-[48px_1fr] items-start gap-4 px-2 py-5 sm:grid-cols-[80px_0.9fr_1.4fr] sm:gap-8 sm:px-4"
                    style={
                      {
                        "--flood": track.color,
                        animation: `rowIn 0.6s ${
                          0.06 * idx
                        }s both cubic-bezier(.22,1,.36,1)`,
                      } as CSSProperties
                    }
                  >
                    <span className="font-display text-xl text-[var(--crimson)] transition-colors group-hover:text-[var(--sun)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h4 className="font-display text-lg !normal-case tracking-tight sm:text-2xl">
                      {item.title}
                    </h4>
                    <p className="col-span-2 text-[15px] opacity-75 sm:col-span-1">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
          </div>
        </div>

        <div className="mt-10 text-center">
          <TransitionLink
            href="/event#guidelines"
            className="btn-ghost text-[var(--ink)]"
          >
            Round 01 guidelines →
          </TransitionLink>
        </div>

        <RevealBlock
          group
          variant="pop"
          stagger={0.1}
          className="mt-16 flex flex-wrap justify-center gap-6"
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
                <span className="label text-[var(--ink)]/60">
                  {bonus.badge}
                </span>
                <h4 className="mt-1 font-display text-xl">{bonus.title}</h4>
                <p className="mt-1 text-sm text-[var(--ink)]/75">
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
