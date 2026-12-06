"use client";

import { RevealBlock, VelocityMarquee } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import {
  EVENT_META,
  FEATURED_PARTNERS,
  PAST_PARTNERS,
  TITLE_PARTNER,
} from "@/lib/eventData";

export default function PartnersSection({ id = "partners" }: { id?: string }) {
  return (
    <section id={id} className="band-cream band-pad relative">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-10 lg:px-16">
        <SectionHeading
          variant="editorial"
          label={`${EVENT_META.name} partners`}
          title={"Backed by\nbrands we love"}
        />

        {/* Title Partner Card */}
        <RevealBlock className="mt-8">
          <div className="stk grid overflow-hidden bg-[var(--charcoal)] text-[var(--cream)] lg:grid-cols-[1.35fr_1fr]">
            <div className="p-7 sm:p-12">
              <span className="desi-sticker bg-[var(--mustard)] text-[var(--charcoal)]">
                {TITLE_PARTNER.role}
              </span>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-xl border-2 border-[var(--charcoal)] bg-white font-display text-lg text-[var(--charcoal)] shadow-[2px_2px_0_0_var(--mustard)]">
                  {TITLE_PARTNER.monogram}
                </span>
                <span className="rounded-lg border border-white/25 bg-white/10 px-3 py-1 text-xs font-extrabold tracking-widest text-[var(--cream)] uppercase">
                  [LOGO PLACEHOLDER]
                </span>
              </div>

              <h3 className="mt-7 font-display text-[clamp(36px,4.8vw,68px)] leading-[0.9]">
                {EVENT_META.name},
                <br />
                powered by{" "}
                <span className="text-[var(--mustard)]">{TITLE_PARTNER.name}</span>
              </h3>

              <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-[var(--cream)]/90 sm:text-[17px]">
                {TITLE_PARTNER.about}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {TITLE_PARTNER.tags.map((tag) => (
                  <span
                    key={tag}
                    className="label rounded-full border border-[var(--cream)]/30 px-3 py-1 text-[10px] text-[var(--cream)]/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-8">
                <a
                  href="#sponsor-placeholder"
                  onClick={(e) => e.preventDefault()}
                  className="btn-ghost border-[var(--mustard)] text-[var(--mustard)]"
                >
                  {TITLE_PARTNER.urlPlaceholder} ↗
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between border-t-2 border-[var(--mustard)]/30 bg-[var(--teal)] p-7 text-[var(--cream)] sm:p-10 lg:border-l-[2.5px] lg:border-t-0 lg:border-[var(--charcoal)]">
              <div>
                <span className="label text-[11px] text-[var(--mustard)]">
                  {TITLE_PARTNER.highlightTag}
                </span>
                <h4 className="mt-3 font-display text-3xl leading-none sm:text-4xl">
                  {TITLE_PARTNER.highlightTitle}
                </h4>
                <p className="mt-4 text-base font-medium leading-relaxed text-[var(--cream)]/95">
                  {TITLE_PARTNER.highlightBody}
                </p>
              </div>
              <div className="mt-8 rounded-2xl border-2 border-[var(--charcoal)] bg-[var(--paper)] p-4 text-[var(--charcoal)] shadow-[3px_3px_0_0_var(--charcoal)]">
                <span className="label text-[10px] text-[var(--vermilion)]">
                  [PARTNER PERK / CREDITS]
                </span>
              </div>
            </div>
          </div>
        </RevealBlock>

        {/* Co-presenting Track Partners */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {FEATURED_PARTNERS.map((partner) => (
            <RevealBlock key={partner.id}>
              <div className="stk flex h-full flex-col justify-between bg-[var(--paper)] p-7 sm:p-9">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className="label rounded-full px-3 py-1 text-[10px] text-[var(--cream)]"
                      style={{ background: partner.accent }}
                    >
                      {partner.role}
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-[var(--ink)] bg-[var(--cream)] font-display text-xs">
                      {partner.monogram}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-[clamp(24px,3vw,36px)] !normal-case leading-none tracking-tight">
                    {partner.name}
                  </h3>
                  <p className="mt-3 text-[15px] font-semibold text-[var(--ink)]">
                    {partner.note}
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink)]/70">
                    {partner.about}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {partner.tags.map((tag) => (
                    <span
                      key={tag}
                      className="label rounded-full border-2 border-[var(--ink)]/20 px-3 py-1 text-[10px] text-[var(--ink)]/75"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>

        {/* Past Partners Grid */}
        <span className="label mt-16 block text-[var(--ink)]/55">
          Past partners · they ran with us before
        </span>
        <RevealBlock
          group
          stagger={0.05}
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-7"
        >
          {PAST_PARTNERS.map((p) => (
            <div
              key={p.name}
              className="group flex flex-col overflow-hidden rounded-[6px] border-2 border-[var(--charcoal)] bg-[var(--paper)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <span className="grid aspect-[4/3] place-items-center bg-white px-4">
                <span className="grid h-14 w-14 place-items-center rounded-[5px] border border-[var(--charcoal)]/20 bg-[var(--cream)] font-display text-lg text-[var(--ink)] transition-transform duration-300 group-hover:scale-[1.06]">
                  {p.monogram}
                </span>
              </span>
              <span className="flex flex-col gap-0.5 border-t-2 border-[var(--ink)] px-3 py-2.5">
                <span className="label text-[9px] text-[var(--crimson)] sm:text-[10px]">
                  {p.edition}
                </span>
                <span className="label text-[9px] leading-tight text-[var(--ink)]/65 sm:text-[10px]">
                  {p.name} · {p.role}
                </span>
              </span>
            </div>
          ))}
        </RevealBlock>
      </div>

      {/* Velocity-reactive partner ticker */}
      <VelocityMarquee
        speed={30}
        className="mt-10 border-y-2 border-[var(--ink)]/15 py-4"
      >
        {PAST_PARTNERS.map((p) => (
          <span key={p.name} className="mx-6 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white font-display text-xs ring-2 ring-[var(--ink)]/10">
              {p.monogram}
            </span>
            <span className="font-display text-lg !normal-case tracking-tight">
              {p.name}
            </span>
            <span className="label text-[10px] text-[var(--ink)]/45">
              {p.edition}
            </span>
            <span className="ml-6 text-[var(--crimson)]" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </VelocityMarquee>
    </section>
  );
}
