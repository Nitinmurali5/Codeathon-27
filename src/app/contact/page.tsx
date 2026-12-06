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

export default function ContactPage() {
  return (
    <>
      <SubpageHero
        label={`Contact · ${EVENT_META.name}`}
        title={"Talk to\nthe crew"}
        badgeText="'27"
        sub={`Questions about registrations, Thiran passes, Round 01 pitch decks, or the ${EVENT_META.hours}-hour finale at ${EVENT_META.venue}? Reach our coordinators directly.`}
        actions={
          <>
            <a
              href="#student-coordinators"
              className="btn-chunky bg-[var(--sun)] text-[var(--ink)]"
            >
              Student coordinators ↓
            </a>
            <a
              href="#faculty-coordinator"
              className="btn-ghost text-[var(--ink)]"
            >
              Faculty coordinator
            </a>
            <TransitionLink
              href="/event#faq"
              className="btn-ghost text-[var(--ink)]"
            >
              Read FAQ →
            </TransitionLink>
          </>
        }
      />

      {/* Faculty Coordinator */}
      <section id="faculty-coordinator" className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
          <SectionHeading
            label="Faculty Guidance"
            title={"Faculty\ncoordinator"}
            sub="Official institutional point of contact for permissions, inter-college teams, and event oversight."
          />

          <RevealBlock className="mt-10">
            <div className="stk grid gap-8 bg-[var(--paper)] p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div>
                <span
                  className="label inline-block rounded-full px-3.5 py-1 text-[11px] text-[var(--cream)]"
                  style={{ background: FACULTY_COORDINATOR.accent }}
                >
                  {FACULTY_COORDINATOR.role}
                </span>
                <h3 className="mt-5 font-display text-2xl !normal-case tracking-tight sm:text-4xl">
                  {FACULTY_COORDINATOR.name}
                </h3>
                <p className="mt-2 text-base font-medium text-[var(--ink)]/90 sm:text-lg">
                  {FACULTY_COORDINATOR.designation}
                </p>
                <p className="mt-1 text-base font-medium text-[var(--ink)]/85">
                  {EVENT_META.venue}
                </p>
              </div>

              <div className="space-y-4 border-t-2 border-[var(--ink)]/15 pt-6 lg:border-l-2 lg:border-t-0 lg:pl-8 lg:pt-0">
                <div>
                  <span className="label block text-xs text-[var(--crimson)]">
                    Phone
                  </span>
                  <a
                    href={`tel:${FACULTY_COORDINATOR.phone.replace(/\s+/g, "")}`}
                    className="mt-1 inline-block font-mono text-base font-bold text-[var(--ink)] transition-colors hover:text-[var(--crimson)]"
                  >
                    {FACULTY_COORDINATOR.phone}
                  </a>
                </div>
                <div>
                  <span className="label block text-xs text-[var(--crimson)]">
                    Email
                  </span>
                  <a
                    href={`mailto:${FACULTY_COORDINATOR.email}`}
                    className="mt-1 inline-block break-all font-mono text-base font-bold text-[var(--ink)] transition-colors hover:text-[var(--crimson)]"
                  >
                    {FACULTY_COORDINATOR.email}
                  </a>
                </div>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Three Student Coordinators */}
      <section id="student-coordinators" className="relative py-16 sm:py-24">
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
              <div
                key={`${member.role}-${idx}`}
                className="stk flex flex-col justify-between bg-[var(--paper)] p-7 transition-transform duration-300 hover:-translate-y-1.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="label rounded-full px-3 py-1 text-[11px] text-[var(--ink)]"
                      style={{ background: member.accent }}
                    >
                      {member.role}
                    </span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[var(--ink)] bg-[var(--cream)] font-mono text-xs font-bold text-[var(--ink)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl !normal-case tracking-tight">
                    {member.name}
                  </h3>
                  <p className="mt-1.5 text-base font-medium text-[var(--ink)]/85">
                    {member.department}
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t-2 border-[var(--ink)]/15 pt-5">
                  <div>
                    <span className="label block text-[11px] text-[var(--crimson)]">
                      Phone
                    </span>
                    <a
                      href={`tel:${member.phone.replace(/\s+/g, "")}`}
                      className="mt-0.5 inline-block font-mono text-sm font-bold text-[var(--ink)] transition-colors hover:text-[var(--crimson)] sm:text-base"
                    >
                      {member.phone}
                    </a>
                  </div>
                  <div>
                    <span className="label block text-[11px] text-[var(--crimson)]">
                      Email
                    </span>
                    <a
                      href={`mailto:${member.email}`}
                      className="mt-0.5 inline-block break-all font-mono text-sm font-bold text-[var(--ink)] transition-colors hover:text-[var(--crimson)] sm:text-[15px]"
                    >
                      {member.email}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </RevealBlock>

          {/* WhatsApp Community & Updates Strip */}
          <div className="stk mt-12 flex flex-col justify-between gap-6 bg-[var(--navy)] p-7 text-[var(--cream)] sm:p-10 lg:flex-row lg:items-center">
            <div>
              <span className="label text-[var(--sun)]">
                Official Participant Updates · {EVENT_META.venue}
              </span>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl">
                Registered? Join the WhatsApp group
              </h3>
              <p className="mt-2 max-w-xl text-base font-medium text-[var(--cream)]/90">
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
                className="btn-chunky border-[var(--sun)] bg-[var(--sun)] text-[var(--ink)]"
              >
                {EVENT_META.whatsappLabel} ↗
              </a>
              <a
                href={EVENT_META.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-[var(--cream)]"
              >
                {EVENT_META.registerLabel} ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      <ClosingCtaSection />
    </>
  );
}
