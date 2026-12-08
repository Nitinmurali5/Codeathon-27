"use client";

import { useEffect, useState } from "react";
import { EVENT_META, GUIDELINE_SECTIONS, GUIDELINES_DATA } from "@/lib/eventData";
import { SignboardPanel, RetroTicket } from "@/components/desi/DesiMotifs";

const TOC_ITEMS = [
  { id: "deck-submission", code: "DECK", label: "Pitch Deck & Submission" },
  ...GUIDELINE_SECTIONS.map((s) => ({
    id: s.id,
    code: s.code,
    label: s.title,
  })),
];

export default function EventGuidelinesGuide() {
  const [activeId, setActiveId] = useState<string>(TOC_ITEMS[0].id);

  useEffect(() => {
    const ids = TOC_ITEMS.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-110px 0px -65% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    const top = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section
      id="guidelines"
      className="relative border-t-2 border-[var(--charcoal)] bg-[var(--cream)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-10 lg:px-16">
        {/* Mandatory Thiran One-Day Pass Banner (#thiran-pass) */}
        <div
          id="thiran-pass"
          className="mb-12 scroll-mt-24 overflow-hidden rounded-[18px] border-[2.5px] border-[var(--charcoal)] bg-[var(--vermilion)] p-6 text-[var(--cream)] shadow-[6px_6px_0_0_var(--charcoal)] sm:p-8"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <span className="desi-sticker border-[var(--charcoal)] bg-[var(--mustard)] text-[var(--charcoal)]">
                ◆ Important · Mandatory Entry Pass
              </span>
              <h3 className="mt-3 font-display text-3xl leading-[0.92] text-[var(--cream)] sm:text-4xl">
                {EVENT_META.thiranPassRule}
              </h3>
              <p className="mt-2.5 text-sm font-semibold leading-relaxed text-[var(--cream)]/95 sm:text-base">
                <strong>{EVENT_META.eligibilityRule}</strong> Teams consist of{" "}
                <strong>4 to 6 members</strong> (1 Team Leader + 3 to 5 Team Members).
                Register your squad on Devpost and ensure every member holds a valid{" "}
                <strong>Jan 28 One-Day Thiran Pass</strong> along with their college ID.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a
                href={EVENT_META.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
              >
                {EVENT_META.registerLabel} ↗
              </a>
              <a
                href={EVENT_META.ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky bg-[var(--charcoal)] text-[var(--mustard)]"
              >
                {EVENT_META.ticketLabel} ↗
              </a>
              <a
                href={EVENT_META.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost border-[var(--cream)] bg-[var(--charcoal)]/25 text-[var(--cream)] hover:bg-[var(--charcoal)]"
              >
                {EVENT_META.whatsappLabel} ↗
              </a>
            </div>
          </div>
        </div>

        {/* Organized 2-Column Documentation Layout: Sticky Contents Rail + Numbered Sections */}
        <div className="grid items-start gap-8 lg:grid-cols-[270px_1fr] lg:gap-12">
          {/* Left Sticky Contents Rail */}
          <aside className="lg:sticky lg:top-24">
            <div className="rounded-[18px] border-2 border-[var(--charcoal)] bg-[var(--paper)] p-5 shadow-[4px_4px_0_0_var(--charcoal)]">
              <p className="label border-b border-[var(--charcoal)]/15 pb-3 text-[11px] text-[var(--ink-muted)]">
                Contents
              </p>
              <nav aria-label="Event guidelines sections" className="mt-3 flex flex-col gap-1">
                {TOC_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpTo(item.id)}
                      className={`group flex items-start gap-2.5 rounded-lg border-l-[3px] px-2.5 py-2 text-left text-[13px] transition-colors ${
                        isActive
                          ? "border-[var(--teal)] bg-[var(--teal)]/10 font-extrabold text-[var(--teal-deep)]"
                          : "border-transparent font-semibold text-[var(--ink-muted)] hover:border-[var(--charcoal)]/30 hover:bg-[var(--cream)] hover:text-[var(--charcoal)]"
                      }`}
                    >
                      <span
                        className={`mt-[1px] shrink-0 font-mono text-[11px] font-extrabold ${
                          isActive ? "text-[var(--vermilion)]" : "text-[var(--ink-muted)]/70"
                        }`}
                      >
                        {item.code}
                      </span>
                      <span className="leading-snug">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Right Detailed Sections */}
          <div className="space-y-12">
            {/* Deck & Submission Overview Card (mirrors Official Resource block) */}
            <div id="deck-submission" className="scroll-mt-24">
              <span className="label text-[11px] text-[var(--vermilion)]">
                Official Submission Format
              </span>
              <h2 className="mt-1 font-display text-4xl leading-[0.9] text-[var(--charcoal)] sm:text-5xl">
                Pitch Deck &amp; Portal
              </h2>
              <p className="mt-2 text-base font-medium text-[var(--ink-muted)]">
                Prepare a clear PDF pitch deck for Round 01 (Jan 2 – Jan 6) and present your updated deck alongside a live working prototype in Round 02 (Jan 28).
              </p>

              <SignboardPanel
                bg="var(--paper)"
                accentBar="var(--vermilion)"
                className="mt-5 p-6 sm:p-7"
              >
                <div className="grid gap-6 md:grid-cols-[1.35fr_0.85fr] md:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="desi-sticker border-[var(--charcoal)] bg-[var(--vermilion)] text-[var(--cream)]">
                        PDF Pitch Deck · Compulsory
                      </span>
                      <span className="desi-sticker border-[var(--charcoal)] bg-[var(--mustard)] text-[var(--charcoal)]">
                        Code Repo · Optional
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-3xl !normal-case leading-none text-[var(--charcoal)]">
                      CODEATHON&apos;27 Submission Deck
                    </h3>
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-[var(--ink-muted)] sm:text-base">
                      Cover your problem statement, proposed solution, system architecture, and selected project domain cleanly in a PDF pitch deck.
                    </p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {GUIDELINES_DATA.submissions.map((sub, idx) => (
                        <div
                          key={sub.tier}
                          className="rounded-xl border-2 border-[var(--charcoal)]/20 bg-[var(--cream)] p-3.5"
                        >
                          <span className="label text-[10px] text-[var(--vermilion)]">
                            Stage 0{idx + 1} · {idx === 0 ? "Online" : "On Site"}
                          </span>
                          <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--charcoal)]">
                            {sub.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border-2 border-[var(--charcoal)] bg-[var(--charcoal)] p-5 text-[var(--cream)]">
                    <div className="flex items-center justify-between text-[10px] font-extrabold tracking-widest text-[var(--mustard)] uppercase">
                      <span>Devpost Portal</span>
                      <span>{EVENT_META.date}</span>
                    </div>
                    <p className="mt-3 text-sm font-medium text-[var(--cream)]/90">
                      Submit your team entry and PDF pitch deck on Devpost before the Round 01 deadline.
                    </p>
                    <div className="mt-5 flex flex-col gap-2.5">
                      <a
                        href={EVENT_META.pitchDeckTemplateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-chunky w-full bg-[var(--teal)] text-[var(--cream)] hover:bg-[var(--mustard)] hover:text-[var(--charcoal)]"
                      >
                        ↓ {EVENT_META.pitchDeckTemplateLabel} ↗
                      </a>
                      <a
                        href={EVENT_META.registerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-chunky w-full bg-[var(--mustard)] text-[var(--charcoal)]"
                      >
                        {EVENT_META.registerLabel} ↗
                      </a>
                      <a
                        href="#sec-02-eligibility"
                        onClick={(e) => {
                          e.preventDefault();
                          jumpTo("sec-02-eligibility");
                        }}
                        className="btn-ghost w-full border-[var(--cream)] text-[var(--cream)]"
                      >
                        Check Team &amp; Pass Rules →
                      </a>
                    </div>
                  </div>
                </div>
              </SignboardPanel>
            </div>

            {/* Sections 01 – 10 */}
            {GUIDELINE_SECTIONS.map((sec, idx) => (
              <article
                key={sec.id}
                id={sec.id}
                className="scroll-mt-24 border-t-2 border-[var(--charcoal)]/15 pt-8"
              >
                <span className="label text-[11px] text-[var(--vermilion)]">
                  {sec.eyebrow}
                </span>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-3xl leading-[0.92] text-[var(--charcoal)] sm:text-4xl">
                    {sec.title}
                  </h2>
                  <span className="font-mono text-xs font-bold text-[var(--ink-muted)]">
                    #{sec.code}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-[var(--teal-deep)] sm:text-base">
                  {sec.subtitle}
                </p>

                <div className="mt-4 rounded-2xl border-2 border-[var(--charcoal)] bg-[var(--paper)] p-5 shadow-[4px_4px_0_0_var(--charcoal)] sm:p-6">
                  <ul className="space-y-3">
                    {sec.points.map((pt, pIdx) => (
                      <li
                        key={pt}
                        className="flex items-start gap-3 text-sm font-medium leading-relaxed text-[var(--charcoal)] sm:text-base"
                      >
                        <span
                          className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-[var(--charcoal)] text-[10px] font-black"
                          style={{
                            background:
                              idx % 3 === 0
                                ? "var(--mustard)"
                                : idx % 3 === 1
                                  ? "var(--teal)"
                                  : "var(--cream)",
                            color: idx % 3 === 1 ? "var(--cream)" : "var(--charcoal)",
                          }}
                        >
                          {pIdx + 1}
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>

                  {sec.callout && (
                    <div
                      className="mt-5 rounded-xl border-2 border-[var(--charcoal)] p-4"
                      style={{
                        background:
                          sec.callout.tone === "vermilion"
                            ? "var(--vermilion)"
                            : sec.callout.tone === "teal"
                              ? "var(--teal)"
                              : "var(--mustard)",
                        color:
                          sec.callout.tone === "mustard" ? "var(--charcoal)" : "var(--cream)",
                      }}
                    >
                      <p className="label text-[10px] opacity-90">{sec.callout.title}</p>
                      <p className="mt-1 text-sm font-extrabold leading-snug sm:text-base">
                        {sec.callout.body}
                      </p>
                    </div>
                  )}
                </div>
              </article>
            ))}

            {/* Quick Deliverables Tickets */}
            <div className="border-t-2 border-[var(--charcoal)]/15 pt-8">
              <span className="label text-[11px] text-[var(--vermilion)]">
                Quick Summary
              </span>
              <h3 className="mt-1 font-display text-3xl text-[var(--charcoal)] sm:text-4xl">
                Round-by-Round Deliverables
              </h3>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                {GUIDELINES_DATA.submissions.map((sub, idx) => (
                  <RetroTicket
                    key={sub.tier}
                    stubBg={idx === 0 ? "var(--mustard)" : "var(--teal)"}
                    stubText={idx === 0 ? "var(--charcoal)" : "var(--cream)"}
                    stub={
                      <span className="font-display text-2xl leading-none">
                        0{idx + 1}
                        <br />
                        <span className="text-xs font-sans font-extrabold tracking-widest uppercase">
                          Round
                        </span>
                      </span>
                    }
                  >
                    <span className="label text-xs text-[var(--vermilion)]">{sub.tier}</span>
                    <p className="mt-3 text-sm font-semibold leading-relaxed text-[var(--charcoal)] sm:text-base">
                      {sub.body}
                    </p>
                  </RetroTicket>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
