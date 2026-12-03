"use client";

import { useState } from "react";
import SubpageHero from "@/components/SubpageHero";
import { RevealBlock } from "@/components/MotionPrimitives";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import { EVENT_META, PROBLEM_STATEMENTS } from "@/lib/eventData";

const DOMAIN_FILTERS = ["All", "[DOMAIN 01]", "[DOMAIN 02]"] as const;
const EDITION_FILTERS = ["All", "2.7", "2.6"] as const;

export default function ProblemStatementsPage() {
  const [domainFilter, setDomainFilter] =
    useState<(typeof DOMAIN_FILTERS)[number]>("All");
  const [editionFilter, setEditionFilter] =
    useState<(typeof EDITION_FILTERS)[number]>("All");

  const filtered = PROBLEM_STATEMENTS.filter((ps) => {
    const matchDomain = domainFilter === "All" || ps.domain === domainFilter;
    const matchEdition = editionFilter === "All" || ps.edition === editionFilter;
    return matchDomain && matchEdition;
  });

  return (
    <>
      <SubpageHero
        label="Problem statement vault"
        title={"Crack\nthe vault"}
        badgeText="PS"
        sub={`This year's tracks plus challenge archives from previous editions of ${EVENT_META.name}. Read them before Round 01.`}
      />

      <section className="relative pb-24 sm:pb-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-16">
          {/* Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y-2 border-[var(--ink)]/15 py-5">
            <div className="flex flex-wrap gap-2">
              {DOMAIN_FILTERS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDomainFilter(d)}
                  className={`label rounded-full border-2 border-[var(--ink)] px-4 py-1.5 transition-colors ${
                    domainFilter === d
                      ? "bg-[var(--ink)] text-[var(--cream)]"
                      : "bg-[var(--paper)] text-[var(--ink)]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="label text-[10px] text-[var(--ink)]/55">
                Edition:
              </span>
              {EDITION_FILTERS.map((ed) => (
                <button
                  key={ed}
                  type="button"
                  onClick={() => setEditionFilter(ed)}
                  className={`label rounded-full border-2 border-[var(--ink)] px-3.5 py-1 transition-colors ${
                    editionFilter === ed
                      ? "bg-[var(--sun)] text-[var(--ink)]"
                      : "bg-[var(--paper)] text-[var(--ink)]/70"
                  }`}
                >
                  {ed === "All" ? "All" : `v${ed}`}
                </button>
              ))}
            </div>
          </div>

          {/* Statements Grid */}
          <RevealBlock
            group
            stagger={0.06}
            className="mt-10 grid gap-6 md:grid-cols-2"
          >
            {filtered.map((ps) => {
              const isDomA = ps.domain === "[DOMAIN 01]";
              return (
                <div
                  key={ps.id}
                  className="stk flex flex-col justify-between bg-[var(--paper)] p-7 sm:p-9"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="label rounded-full px-3 py-1 text-[10px] text-[var(--cream)]"
                        style={{
                          background: isDomA
                            ? "var(--crimson)"
                            : "var(--navy)",
                        }}
                      >
                        {ps.domain} · {ps.track}
                      </span>
                      <span className="label text-[10px] text-[var(--ink)]/55">
                        Edition {ps.edition}
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-2xl !normal-case leading-snug tracking-tight">
                      {ps.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--ink)]/75">
                      {ps.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--ink)]/15 pt-4 text-xs">
                    <span className="label text-[10px] text-[var(--ink)]/60">
                      Expected: {ps.deliverable}
                    </span>
                    <span className="font-mono font-bold text-[var(--crimson)]">
                      [BRIEF PDF ↗]
                    </span>
                  </div>
                </div>
              );
            })}
          </RevealBlock>
        </div>
      </section>

      <ClosingCtaSection />
    </>
  );
}
