"use client";

import { useState } from "react";
import { RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import SectionHeading from "@/components/SectionHeading";
import { EVENT_META, FAQ_ITEMS } from "@/lib/eventData";

export default function FaqSection({ id = "faq" }: { id?: string }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id={id} className="band-cream band-pad relative">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 sm:px-10 lg:grid-cols-[1fr_1.6fr] lg:px-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            variant="editorial"
            label="FAQ"
            title={"Got\nquestions?"}
            sub={`Everything you need before you start building at ${EVENT_META.name}.`}
          />

          <div className="mt-7 hidden items-center gap-4 border-t-2 border-[var(--charcoal)]/20 pt-5 lg:flex">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-[5px] border-2 border-[var(--charcoal)] bg-[var(--mustard)]">
              <span className="font-display text-2xl leading-none text-[var(--charcoal)]">?</span>
            </div>
            <div>
              <p className="label text-[var(--crimson)]">Need more help?</p>
              <p className="mt-1 text-base font-medium text-[var(--ink)]/85">
                Join WhatsApp after registering for updates
              </p>
              <div className="mt-2 flex flex-wrap gap-4">
                <a
                  href={EVENT_META.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label inline-block text-xs text-[var(--crimson)] hover:underline"
                >
                  {EVENT_META.whatsappLabel} ↗
                </a>
                <TransitionLink
                  href="/contact"
                  className="label inline-block text-xs text-[var(--ink)] hover:text-[var(--crimson)] hover:underline"
                >
                  Contact coordinators →
                </TransitionLink>
              </div>
            </div>
          </div>
        </div>

        <RevealBlock group stagger={0.06} className="border-b-2 border-[var(--ink)]/15">
          {FAQ_ITEMS.map((item, idx) => {
            const expanded = openIdx === idx;
            const panelId = `faq-panel-${idx}`;
            const btnId = `faq-btn-${idx}`;
            return (
              <div key={item.q} className="border-t-2 border-[var(--ink)]/15">
                <button
                  id={btnId}
                  type="button"
                  onClick={() => setOpenIdx(expanded ? null : idx)}
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="flex items-start gap-5">
                    <span
                      className={`label pt-1.5 transition-colors ${
                        expanded
                          ? "text-[var(--crimson)]"
                          : "text-[var(--ink)]/40"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-lg !normal-case !leading-[1.12] tracking-tight transition-transform duration-500 group-hover:translate-x-2 sm:text-2xl">
                      {item.q}
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-[5px] border-2 border-[var(--charcoal)] transition-all duration-300 ${
                      expanded
                        ? "rotate-45 bg-[var(--rani)] text-[var(--cream)]"
                        : "bg-[var(--paper)] text-[var(--charcoal)]"
                    }`}
                  >
                    <span className="text-lg font-black leading-none">+</span>
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  aria-hidden={!expanded}
                  className="grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                  style={{
                    gridTemplateRows: expanded ? "1fr" : "0fr",
                    opacity: expanded ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <p className="pb-6 pl-10 pr-4 text-base font-medium leading-relaxed text-[var(--ink)]/90 sm:pl-12">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </RevealBlock>
      </div>
    </section>
  );
}
