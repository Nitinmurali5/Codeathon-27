"use client";

import type { CSSProperties } from "react";
import { RevealBlock } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { EVENT_META, TEAM_GROUPS } from "@/lib/eventData";

export default function TeamSection({ id = "team" }: { id?: string }) {
  const headerColors = ["#F4B942", "#087E83", "#C76D45"];
  const headerInk = ["#24201E", "#FFF1D0", "#FFF1D0"];

  return (
    <section
      id={id}
      className="band-teal band-pad relative border-y-2 border-[var(--charcoal)]"
    >
      <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
        <SectionHeading
          dark
          variant="signage"
          label={`Organising committee · ${EVENT_META.edition}`}
          title={`The crew\nbehind ${EVENT_META.edition}`}
        />

        <div className="mt-9 grid gap-6 md:grid-cols-2">
          {TEAM_GROUPS.map((group, gi) => (
            <RevealBlock
              key={group.role}
              delay={0.08 * gi}
              className="overflow-hidden rounded-[6px] border-2 border-[var(--charcoal)] bg-[var(--cream)] text-[var(--charcoal)]"
            >
              <div
                className="flex items-baseline justify-between border-b-2 border-[var(--charcoal)] px-5 py-3.5"
                style={{
                  background: headerColors[gi % headerColors.length],
                  color: headerInk[gi % headerInk.length],
                }}
              >
                <h3 className="font-display text-2xl leading-none">
                  {group.role}
                </h3>
                <span className="rounded-lg border border-current/40 px-2 py-0.5 text-[10px] font-black tracking-widest uppercase">
                  {String(group.people.length).padStart(2, "0")}
                </span>
              </div>

              <ul>
                {group.people.map((person, pi) => (
                  <li
                    key={`${group.role}-${pi}`}
                    className="row-flood group flex items-center justify-between gap-3 px-4 py-3.5"
                    style={{ "--flood": "#087E83" } as CSSProperties}
                  >
                    <span className="font-display text-xl !normal-case leading-none tracking-tight">
                      {person.name}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="label text-[10px] opacity-75 transition-opacity group-hover:opacity-100">
                        {person.title}
                      </span>
                      {person.linkedin && (
                        <a
                          href={person.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${person.name} on LinkedIn`}
                          title={`${person.name} · LinkedIn`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-[5px] border border-[var(--charcoal)] bg-[#0A66C2] text-white shadow-[2px_2px_0_0_var(--charcoal)] transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--charcoal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--charcoal)]"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            className="h-4 w-4 fill-current"
                          >
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                          </svg>
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
