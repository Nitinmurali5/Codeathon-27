"use client";

import SubpageHero from "@/components/SubpageHero";
import SectionHeading from "@/components/SectionHeading";
import { RevealBlock } from "@/components/MotionPrimitives";
import { TransitionLink } from "@/components/PageTransition";
import ClosingCtaSection from "@/components/sections/ClosingCtaSection";
import {
  EVENT_META,
  FACULTY_COORDINATOR,
  STUDENT_COORDINATORS,
} from "@/lib/eventData";
import { SignboardPanel } from "@/components/desi/DesiMotifs";

export default function ContactPage() {
  return (
    <>
      <SubpageHero
        surface="teal"
        motif="ticket"
        title={"Talk to\nthe crew"}
        badgeText="'27"
        sub={`Questions about registrations, Thiran passes, Round 01 pitch decks, or the ${EVENT_META.hours}-hour finale at ${EVENT_META.venue}? Reach our coordinators directly.`}
        actions={
          <>
            <a
              href="#student-coordinators"
              className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
            >
              Student coordinators ↓
            </a>
            <a
              href="#faculty-coordinator"
              className="btn-ghost border-[var(--cream)] text-[var(--cream)]"
            >
              Faculty coordinator
            </a>
            <TransitionLink
              href="/event#faq"
              className="btn-ghost border-[var(--cream)] text-[var(--cream)]"
            >
              Read FAQ →
            </TransitionLink>
          </>
        }
      />

      {/* Faculty Coordinator — Institutional Nameplate Signboard */}
      <section id="faculty-coordinator" className="relative bg-[var(--paper)] py-16 sm:py-24">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Faculty Guidance"
            title={"Faculty\ncoordinator"}
            sub="Official institutional point of contact for permissions, inter-college teams, and event oversight."
          />

          <RevealBlock className="mt-10">
            <SignboardPanel
              bg="var(--cream)"
              accentBar={FACULTY_COORDINATOR.accent}
              className="p-7 sm:p-10"
            >
              <div className="grid gap-8 lg:grid-cols-[auto_1.25fr_1fr] lg:items-center">
                {/* Institutional Monogram Seal */}
                <div className="flex items-center gap-5 lg:flex-col lg:items-center lg:gap-3">
                  <div className="relative flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border-[3px] border-[var(--charcoal)] bg-[var(--mustard)] shadow-[5px_5px_0_0_var(--charcoal)] sm:h-28 sm:w-28">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-1.5 rounded-xl border border-dashed border-[var(--charcoal)]/40"
                    />
                    <span className="font-mono text-[9px] font-extrabold tracking-[0.2em] text-[var(--charcoal)]/80 uppercase">
                      SECE · CCE
                    </span>
                    <span className="font-display text-4xl leading-none tracking-tight text-[var(--charcoal)] sm:text-5xl">
                      RM
                    </span>
                  </div>
                  <div className="lg:text-center">
                    <span className="inline-block rounded-full border border-[var(--charcoal)] bg-[var(--paper)] px-3 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[var(--charcoal)] uppercase">
                      Faculty Advisor
                    </span>
                  </div>
                </div>

                {/* Nameplate & Oversight Scope */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="desi-sticker"
                      style={{
                        background: FACULTY_COORDINATOR.accent,
                        color: "var(--cream)",
                      }}
                    >
                      {FACULTY_COORDINATOR.role}
                    </span>
                    <span className="rounded-full border border-[var(--charcoal)]/25 bg-[var(--paper)] px-2.5 py-1 text-[10px] font-extrabold tracking-widest text-[var(--charcoal)] uppercase">
                      {EVENT_META.name}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-3xl !normal-case leading-none tracking-tight text-[var(--charcoal)] sm:text-5xl">
                    {FACULTY_COORDINATOR.name}
                  </h3>
                  <p className="mt-2.5 text-base font-bold text-[var(--charcoal)] sm:text-lg">
                    {FACULTY_COORDINATOR.designation}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--ink-muted)] sm:text-base">
                    {EVENT_META.venue}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {[
                      "Official Approvals",
                      "Inter-College OD / Letters",
                      "Event Governance",
                    ].map((scope) => (
                      <span
                        key={scope}
                        className="rounded-lg border border-[var(--charcoal)]/20 bg-[var(--paper)] px-2.5 py-1 text-xs font-bold text-[var(--charcoal)]"
                      >
                        ◆ {scope}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Direct Contact & Quick Actions */}
                <div className="space-y-4 border-t-2 border-dashed border-[var(--charcoal)]/25 pt-6 lg:border-l-2 lg:border-t-0 lg:pl-8 lg:pt-0">
                  <div>
                    <span className="label block text-xs text-[var(--vermilion)]">
                      Phone
                    </span>
                    <a
                      href={`tel:${FACULTY_COORDINATOR.phone.replace(/\s+/g, "")}`}
                      className="mt-1 inline-block text-base font-extrabold text-[var(--charcoal)] transition-colors hover:text-[var(--vermilion)] sm:text-lg"
                    >
                      {FACULTY_COORDINATOR.phone}
                    </a>
                  </div>
                  <div>
                    <span className="label block text-xs text-[var(--vermilion)]">
                      Email
                    </span>
                    <a
                      href={`mailto:${FACULTY_COORDINATOR.email}`}
                      className="mt-1 inline-block break-all text-base font-extrabold text-[var(--charcoal)] transition-colors hover:text-[var(--vermilion)]"
                    >
                      {FACULTY_COORDINATOR.email}
                    </a>
                  </div>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <a
                      href={`tel:${FACULTY_COORDINATOR.phone.replace(/\s+/g, "")}`}
                      className="btn-chunky bg-[var(--mustard)] px-4 py-2 text-xs text-[var(--charcoal)]"
                    >
                      Call Office ↗
                    </a>
                    <a
                      href={`mailto:${FACULTY_COORDINATOR.email}`}
                      className="btn-ghost border-[var(--charcoal)] bg-[var(--paper)] px-4 py-2 text-xs text-[var(--charcoal)]"
                    >
                      Send Email ↗
                    </a>
                  </div>
                </div>
              </div>
            </SignboardPanel>
          </RevealBlock>
        </div>
      </section>

      {/* Three Student Coordinators — Street Desk Signboards */}
      <section
        id="student-coordinators"
        className="relative border-t-2 border-[var(--charcoal)] bg-[var(--cream)] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Organizing Desk"
            title={"Student\ncoordinators"}
            sub="Reach out to any of our three student coordinators for day-to-day team support, domain clarifications, and logistics."
          />

          <RevealBlock
            group
            stagger={0.08}
            className="mt-12 grid gap-6 md:grid-cols-3"
          >
            {STUDENT_COORDINATORS.map((member, idx) => (
              <SignboardPanel
                key={`${member.role}-${idx}`}
                bg="var(--paper)"
                accentBar={member.accent}
                className="flex flex-col justify-between p-7 transition-transform duration-200 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="desi-sticker"
                      style={{ background: member.accent, color: "var(--charcoal)" }}
                    >
                      {member.role}
                    </span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-[var(--charcoal)] bg-[var(--mustard)] text-xs font-black text-[var(--charcoal)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-3xl !normal-case leading-none tracking-tight text-[var(--charcoal)]">
                    {member.name}
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-[var(--ink-muted)] sm:text-base">
                    {member.department}
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t-2 border-dashed border-[var(--charcoal)]/20 pt-5">
                  <div>
                    <span className="label block text-[10px] text-[var(--vermilion)]">
                      Phone
                    </span>
                    <a
                      href={`tel:${member.phone.replace(/\s+/g, "")}`}
                      className="mt-0.5 inline-block text-sm font-extrabold text-[var(--charcoal)] transition-colors hover:text-[var(--vermilion)] sm:text-base"
                    >
                      {member.phone}
                    </a>
                  </div>
                  <div>
                    <span className="label block text-[10px] text-[var(--vermilion)]">
                      Email
                    </span>
                    <a
                      href={`mailto:${member.email}`}
                      className="mt-0.5 inline-block break-all text-sm font-extrabold text-[var(--charcoal)] transition-colors hover:text-[var(--vermilion)] sm:text-[15px]"
                    >
                      {member.email}
                    </a>
                  </div>
                </div>
              </SignboardPanel>
            ))}
          </RevealBlock>

          {/* WhatsApp Community & Updates Strip */}
          <div className="stk mt-12 flex flex-col justify-between gap-6 bg-[var(--teal)] p-7 text-[var(--cream)] sm:p-10 lg:flex-row lg:items-center">
            <div>
              <span className="desi-sticker bg-[var(--mustard)] text-[var(--charcoal)]">
                Official Participant Updates · {EVENT_META.venue}
              </span>
              <h3 className="mt-4 font-display text-3xl leading-none sm:text-4xl">
                Registered? Join the WhatsApp group
              </h3>
              <p className="mt-2.5 max-w-xl text-base font-medium text-[var(--cream)]/95">
                All registered participants are required to join our official
                WhatsApp group for Finale Lineup announcements, Round 01 notes,
                and Jan 28 sprint updates.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={EVENT_META.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
              >
                {EVENT_META.whatsappLabel} ↗
              </a>
              <a
                href={EVENT_META.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost border-[var(--cream)] text-[var(--cream)]"
              >
                {EVENT_META.registerLabel} ↗
              </a>
              <a
                href={EVENT_META.ticketUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chunky bg-[var(--vermilion)] text-[var(--cream)]"
              >
                {EVENT_META.ticketLabel} ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      <ClosingCtaSection />
    </>
  );
}
