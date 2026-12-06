"use client";

import { useState } from "react";
import { RevealBlock } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { EVENT_META, PRIZE_COINS } from "@/lib/eventData";

const COIN_BG = ["#FFF8E7", "#D93828", "#087E83"];
const COIN_TEXT = ["#24201E", "#FFF1D0", "#FFF1D0"];
const COIN_RIM = ["#9C6A10", "#7D1912", "#04494C"];

export default function PrizesSection({ id = "prizes" }: { id?: string }) {
  const [flipped, setFlipped] = useState<number | null>(null);

  return (
    <section id={id} className="band-mustard band-pad relative border-b-2 border-[var(--charcoal)]">
      <div
        aria-hidden="true"
        className="desi-halftone pointer-events-none absolute inset-0 opacity-25"
      />
      <div className="relative z-10 mx-auto max-w-[1300px] px-5 sm:px-10">
        <SectionHeading
          variant="signage"
          align="center"
          label="Loot drop"
          title={"Prizes worth\nthe all-nighter"}
          sub="Hover or tap a coin to flip it."
        />

        <RevealBlock
          group
          variant="pop"
          stagger={0.14}
          className="mx-auto mt-10 grid max-w-5xl justify-items-center gap-8 sm:mt-12 md:grid-cols-3 md:gap-10"
        >
          {PRIZE_COINS.map((coin, idx) => {
            const isFlipped = flipped === idx;
            return (
              <div
                key={coin.id}
                className={`relative flex w-full items-start justify-center ${
                  idx === 1 ? "md:mt-10" : ""
                }`}
              >
                <div className="relative aspect-square w-full max-w-[270px] sm:max-w-[300px]">

                  <button
                    type="button"
                    aria-pressed={isFlipped}
                    aria-label={`${coin.tag} prizes — flip coin for breakdown`}
                    className="perspective relative h-full w-full cursor-pointer rounded-full text-left"
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setFlipped(idx);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "mouse") setFlipped(null);
                    }}
                    onClick={() => setFlipped(isFlipped ? null : idx)}
                  >
                    <div
                      className="preserve-3d relative h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(.34,1.56,.64,1)]"
                      style={{
                        transform: `rotateY(${isFlipped ? 180 : 0}deg) rotateX(${
                          isFlipped ? 0 : 8
                        }deg)`,
                      }}
                    >
                      {/* Front face */}
                      <div
                        className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-full border-[4px] border-[var(--ink)] p-6 text-center"
                        style={{
                          background: COIN_BG[idx],
                          color: COIN_TEXT[idx],
                          boxShadow: `0 12px 0 0 ${COIN_RIM[idx]}, 0 24px 40px -12px rgba(21,6,11,0.35)`,
                        }}
                      >
                        <span className="absolute inset-3 rounded-full border-2 border-dashed border-current/25" />
                        <span className="label text-[11px] opacity-85">
                          {EVENT_META.name} · {coin.tag}
                        </span>
                        <span className="mt-3 font-display text-[clamp(24px,3.2vw,38px)] leading-none tracking-tight">
                          {coin.amount}
                        </span>
                        <span className="mt-3 max-w-[200px] text-sm font-medium opacity-90">
                          {coin.note}
                        </span>
                        <span className="label mt-5 rounded-full border border-current/30 px-3 py-1 text-[9px]">
                          Tap / hover to flip
                        </span>
                      </div>

                      {/* Back face */}
                      <div
                        className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-full border-[4px] border-[var(--ink)] bg-[var(--paper)] p-7 text-center text-[var(--ink)]"
                        style={{
                          transform: "rotateY(180deg)",
                          boxShadow: `0 12px 0 0 ${COIN_RIM[idx]}, 0 24px 40px -12px rgba(21,6,11,0.35)`,
                        }}
                      >
                        <span className="absolute inset-3 rounded-full border-2 border-dashed border-[var(--ink)]/20" />
                        <span className="label text-[10px] text-[var(--crimson)]">
                          {coin.tag} breakdown
                        </span>
                        <ul className="mt-4 w-full max-w-[215px] space-y-2.5 text-[15px]">
                          {coin.breakdown.map((row) => (
                            <li
                              key={row.place}
                              className="flex items-center justify-between border-b border-[var(--ink)]/15 pb-1.5"
                            >
                              <span className="font-semibold opacity-90">
                                {row.place}
                              </span>
                              <span className="font-mono text-sm font-bold">
                                {row.value}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </RevealBlock>

        <div className="mx-auto mt-10 max-w-xl">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border-2 border-[var(--charcoal)] bg-[var(--charcoal)] px-6 py-4 text-[var(--cream)]">
            <span className="label text-[var(--mustard)]">◆ Total Prize Pool</span>
            <span className="font-display text-3xl leading-none text-[var(--cream)] sm:text-4xl">
              [TOTAL PRIZE POOL]
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
