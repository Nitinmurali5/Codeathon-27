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
import { SignboardPanel } from "@/components/desi/DesiMotifs";

export default function SponsorsPage() {
  return (
    <>
      <SubpageHero
        surface="cream"
        motif="sunburst"
        label={`Partner with ${EVENT_META.name}`}
        title={"Fuel\nthe relay"}
        badgeText="'27"
        sub={`Put your developer tools, APIs, and hiring pipeline in front of high-agency builders across ${EVENT_META.hours} hours.`}
        actions={
          <>
            <a
              href="#brochure-placeholder"
              onClick={(e) => e.preventDefault()}
              className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
            >
              [SPONSORSHIP BROCHURE LINK] ↓
            </a>
            <a href="#tiers" className="btn-ghost border-[var(--charcoal)] text-[var(--charcoal)]">
              See tiers
            </a>
            <a href="#contact" className="btn-ghost border-[var(--charcoal)] bg-[var(--paper)] text-[var(--charcoal)]">
              Talk to us
            </a>
          </>
        }
      />

      <PartnersSection id="partners-overview" />

      {/* Audience Reach */}
      <section className="relative border-t-2 border-[var(--charcoal)] bg-[var(--paper)] py-20 sm:py-24">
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
                className="stk bg-[var(--cream)] p-6 sm:p-8"
              >
                <div className="font-display text-4xl leading-none text-[var(--vermilion)] sm:text-5xl">
                  {r.value}
                </div>
                <div className="label mt-3 text-xs text-[var(--charcoal)]">
                  {r.label}
                </div>
              </div>
            ))}
          </RevealBlock>
        </div>
      </section>

      {/* Sponsorship Tiers — Clean Restrained Signboards */}
      <section id="tiers" className="relative bg-[var(--cream)] py-20 sm:py-28">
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
              <SignboardPanel
                key={tier.tier}
                bg="var(--paper)"
                accentBar={tier.accent}
                className="flex flex-col justify-between p-7"
              >
                <div>
                  <span
                    className="desi-sticker"
                    style={{ background: tier.accent, color: "var(--charcoal)" }}
                  >
                    {tier.tier}
                  </span>
                  <div className="mt-5 font-display text-3xl leading-none text-[var(--charcoal)]">
                    {tier.amount}
                  </div>
                  <ul className="mt-6 space-y-2.5 text-sm font-semibold text-[var(--ink-muted)] sm:text-base">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <span className="text-[var(--vermilion)]">✦</span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#contact"
                  className="label mt-8 inline-block border-t-2 border-dashed border-[var(--charcoal)]/20 pt-4 text-[var(--vermilion)] hover:underline"
                >
                  Inquire about {tier.tier} →
                </a>
              </SignboardPanel>
            ))}
          </RevealBlock>
        </div>
      </section>

      {/* Why Sponsor */}
      <section className="relative border-t-2 border-[var(--charcoal)] bg-[var(--paper)] py-20 sm:py-28">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Why sponsor"
            title={"Six reasons to\nrun with us"}
          />

          <div className="mt-10 overflow-hidden rounded-[22px] border-[2.5px] border-[var(--charcoal)] bg-[var(--cream)] shadow-[6px_6px_0_0_var(--charcoal)]">
            {WHY_SPONSOR_REASONS.map((reason, idx) => (
              <div
                key={idx}
                className="row-flood group flex items-baseline gap-6 px-5 py-5"
                style={{ "--flood": "#D93828" } as CSSProperties}
              >
                <span className="font-display text-2xl leading-none text-[var(--vermilion)] group-hover:text-[var(--mustard)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="text-base font-medium sm:text-lg">{reason}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Block */}
      <section id="contact" className="relative bg-[var(--cream)] py-20 sm:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-10 lg:px-16">
          <div className="stk bg-[var(--charcoal)] p-8 text-[var(--cream)] sm:p-14">
            <span className="desi-sticker bg-[var(--mustard)] text-[var(--charcoal)]">
              Contact
            </span>
            <h2 className="mt-5 font-display text-[clamp(44px,6.5vw,92px)] leading-[0.86]">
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
                className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
              >
                [PARTNER EMAIL] ↗
              </a>
              <span className="btn-ghost border-[var(--cream)] text-[var(--cream)]">
                Department of Computer and Communication Engineering · [PHONE]
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
