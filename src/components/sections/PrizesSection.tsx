"use client";

import { useState } from "react";
import { RevealBlock } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { EVENT_META, PRIZE_COINS } from "@/lib/eventData";

const COIN_BG = ["var(--crimson)", "var(--navy)", "var(--teal)", "var(--sun)"];
const COIN_TEXT = ["var(--cream)", "var(--cream)", "var(--ink)", "var(--ink)"];
const COIN_RIM = ["#620821", "#06102e", "#2d6d6d", "#b88400"];

export default function PrizesSection({ id = "prizes" }: { id?: string }) {
  const [flipped, setFlipped] = useState<number | null>(null);

  return (
    <section id={id} className="relative py-24 sm:py-32">
      <div className="relative z-10 mx-auto max-w-[1300px] px-5 sm:px-10">
        <SectionHeading
          align="center"
          label="Loot drop"
          title={"Prizes worth\nthe all-nighter"}
          sub="Hover or tap a coin to flip it."
        />

        <RevealBlock
          group
          variant="pop"
          stagger={0.14}
          className="mt-12 grid justify-items-center gap-8 sm:mt-16 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4"
        >
          {PRIZE_COINS.map((coin, idx) => {
            const isFlipped = flipped === idx;
            return (
              <div
                key={coin.id}
                className={`@container relative flex w-full items-start justify-center ${
                  idx % 2 === 1 ? "" : "lg:mt-10"
                }`}
              >
                <div className="relative mt-[20cqw] aspect-square w-full max-w-[260px] sm:max-w-[320px]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[90%] left-1/2 -translate-x-1/2 select-none whitespace-pre text-center font-display text-[15cqw] leading-[0.86] text-[var(--cream)]"
                    style={{
                      textShadow:
                        "-1px -1px 0 rgba(255,255,255,0.9), 1px 1px 0 rgba(21,6,11,0.14), 3px 3px 6px rgba(21,6,11,0.14)",
                    }}
                  >
                    {coin.title}
                  </span>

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
                        <span className="label text-[10px] opacity-75">
                          {EVENT_META.name} · {coin.tag}
                        </span>
                        <span className="mt-3 font-display text-[clamp(24px,3.2vw,38px)] leading-none tracking-tight">
                          {coin.amount}
                        </span>
                        <span className="mt-3 max-w-[190px] text-xs opacity-75">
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
                        <ul className="mt-4 w-full max-w-[210px] space-y-2.5 text-sm">
                          {coin.breakdown.map((row) => (
                            <li
                              key={row.place}
                              className="flex items-center justify-between border-b border-[var(--ink)]/15 pb-1.5"
                            >
                              <span className="font-medium opacity-75">
                                {row.place}
                              </span>
                              <span className="font-mono text-xs font-bold">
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

        <div className="mx-auto mt-14 max-w-xl">
          <div className="stk flex flex-wrap items-center justify-between gap-4 bg-[var(--paper)] px-6 py-4">
            <span className="label text-[var(--crimson)]">Total Prize Pool</span>
            <span className="font-display text-2xl text-[var(--ink)] sm:text-3xl">
              [TOTAL PRIZE POOL]
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
