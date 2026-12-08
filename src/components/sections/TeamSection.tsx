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
                    className="row-flood group flex items-center justify-between px-4 py-3.5"
                    style={{ "--flood": "#087E83" } as CSSProperties}
                  >
                    <span className="font-display text-xl !normal-case leading-none tracking-tight">
                      {person.name}
                    </span>
                    <span className="label text-[10px] opacity-75 transition-opacity group-hover:opacity-100">
                      {person.title}
                    </span>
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
