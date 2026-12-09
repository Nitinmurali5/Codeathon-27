"use client";

import SubpageHero from "@/components/SubpageHero";
import { TransitionLink } from "@/components/PageTransition";
import { EVENT_META } from "@/lib/eventData";

export default function SponsorsPage() {
  return (
    <SubpageHero
      surface="cream"
      motif="sunburst"
      label={`Partner with ${EVENT_META.name}`}
      title={"Partnerships\non hold"}
      badgeText="'27"
      sub={`Official sponsorship tiers and partner announcements for ${EVENT_META.name} will be shared here soon.`}
      actions={
        <>
          <TransitionLink
            href="/"
            className="btn-chunky bg-[var(--mustard)] text-[var(--charcoal)]"
          >
            Back to home →
          </TransitionLink>
          <TransitionLink
            href="/contact"
            className="btn-ghost border-[var(--charcoal)] bg-[var(--paper)] text-[var(--charcoal)]"
          >
            Contact organizers
          </TransitionLink>
        </>
      }
    />
  );
}
