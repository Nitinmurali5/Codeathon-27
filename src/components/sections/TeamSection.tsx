"use client";

import type { CSSProperties } from "react";
import { RevealBlock } from "@/components/MotionPrimitives";
import SectionHeading from "@/components/SectionHeading";
import { EVENT_META, TEAM_GROUPS } from "@/lib/eventData";

export default function TeamSection({ id = "team" }: { id?: string }) {
  return (
    <section id={id} className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-[1300px] px-5 sm:px-10 lg:px-16">
        <SectionHeading
          label={`Organising committee · ${EVENT_META.edition}`}
          title={`The crew\nbehind ${EVENT_META.edition}`}
        />

        <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
          {TEAM_GROUPS.map((group, gi) => (
            <RevealBlock key={group.role} delay={0.08 * gi}>
              <div className="flex items-baseline justify-between pb-3">
                <h3 className="font-display text-xl">{group.role}</h3>
                <span className="label text-[var(--ink)]/45">
                  {String(group.people.length).padStart(2, "0")}
                </span>
              </div>

              <ul className="border-b-2 border-[var(--ink)]/15">
                {group.people.map((person, pi) => (
                  <li
                    key={`${group.role}-${pi}`}
                    className="row-flood group flex items-center justify-between px-3 py-4"
                    style={{ "--flood": "var(--navy)" } as CSSProperties}
                  >
                    <span className="font-display text-base !normal-case tracking-tight">
                      {person.name}
                    </span>
                    <span className="label text-[10px] opacity-60 transition-opacity group-hover:opacity-95">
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
