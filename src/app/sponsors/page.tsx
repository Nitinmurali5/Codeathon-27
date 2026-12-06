"use client";

import type { CSSProperties } from "react";
import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import { RevealBlock } from "@/components/MotionPrimitives";
import PartnersSection from "@/components/sections/PartnersSection";
import {
  EVENT_META,
  SPONSOR_REACH,
  SPONSOR_TIERS,
  WHY_SPONSOR_REASONS,
} from "@/lib/eventData";

export default function SponsorsPage() {
  return (
    <>
      <SubpageHero
        label={`Partner with ${EVENT_META.name}`}
        title={"Fuel\nthe relay"}
        badgeText="'27"
        sub={`Put your developer tools, APIs, and hiring pipeline in front of high-agency builders across ${EVENT_META.hours} hours.`}
        actions={
          <>
            <a
              href="#brochure-placeholder"
              onClick={(e) => e.preventDefault()}
              className="btn-chunky bg-[var(--sun)] text-[var(--ink)]"
            >
              [SPONSORSHIP BROCHURE LINK] ↓
            </a>
            <a href="#tiers" className="btn-ghost text-[var(--ink)]">
              See tiers
            </a>
            <a href="#contact" className="btn-ghost text-[var(--ink)]">
              Talk to us
            </a>
          </>
        }
      />

      <PartnersSection id="partners-overview" />

      {/* Audience Reach */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Your reach"
            title={"The crowd\nyou'll meet"}
          />

          <RevealBlock
            group
            stagger={0.08}
            className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4"
          >
            {SPONSOR_REACH.map((r) => (
              <div
                key={r.label}
                className="stk bg-[var(--paper)] p-6 sm:p-8"
              >
                <div className="font-display text-3xl text-[var(--crimson)] sm:text-4xl">
                  {r.value}
                </div>
                <div className="label mt-3 text-xs text-[var(--ink)]/85">
                  {r.label}
                </div>
              </div>
            ))}
          </RevealBlock>
        </div>
      </section>

      {/* Sponsorship Tiers */}
      <section id="tiers" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Sponsorship levels"
            title={"Climb the\nladder"}
          />

          <RevealBlock
            group
            stagger={0.08}
            className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4"
          >
            {SPONSOR_TIERS.map((tier) => (
              <div
                key={tier.tier}
                className="stk flex flex-col justify-between bg-[var(--paper)] p-7"
              >
                <div>
                  <span
                    className="label inline-block rounded-full px-3 py-1 text-[11px] text-[var(--ink)]"
                    style={{ background: tier.accent }}
                  >
                    {tier.tier}
                  </span>
                  <div className="mt-5 font-display text-2xl">
                    {tier.amount}
                  </div>
                  <ul className="mt-6 space-y-2.5 text-base font-medium text-[var(--ink)]/90">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <span className="text-[var(--crimson)]">✦</span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#contact"
                  className="label mt-8 inline-block border-t border-[var(--ink)]/15 pt-4 text-[var(--crimson)]"
                >
                  Inquire about {tier.tier} →
                </a>
              </div>
            ))}
          </RevealBlock>
        </div>
      </section>

      {/* Why Sponsor */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Why sponsor"
            title={"Six reasons to\nrun with us"}
          />

          <div className="mt-10 border-b-2 border-[var(--ink)]/15">
            {WHY_SPONSOR_REASONS.map((reason, idx) => (
              <div
                key={idx}
                className="row-flood group flex items-baseline gap-6 px-3 py-5"
                style={{ "--flood": "var(--crimson)" } as CSSProperties}
              >
                <span className="font-display text-xl text-[var(--crimson)] group-hover:text-[var(--sun)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="text-base sm:text-lg">{reason}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Block */}
      <section id="contact" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-16">
          <div className="stk bg-[var(--navy)] p-8 text-[var(--cream)] sm:p-14">
            <span className="label text-[var(--sun)]">Contact</span>
            <h2 className="mt-4 font-display text-[clamp(36px,5vw,76px)] leading-[0.9]">
              Let&apos;s talk.
            </h2>
            <p className="mt-4 max-w-xl text-base font-medium text-[var(--cream)]/90 sm:text-lg">
              Reach out to customize a track, API bounty, food partnership, or
              hiring booth for {EVENT_META.name}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#email-placeholder"
                onClick={(e) => e.preventDefault()}
                className="btn-chunky border-[var(--sun)] bg-[var(--sun)] text-[var(--ink)]"
              >
                [PARTNER EMAIL] ↗
              </a>
              <span className="btn-ghost text-[var(--cream)]">
                Department of Computer and Communication Engineering · [PHONE]
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
