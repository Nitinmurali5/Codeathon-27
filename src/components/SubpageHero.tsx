import type { ReactNode } from "react";
import { RevealBlock, SplitHeading } from "./MotionPrimitives";

export default function SubpageHero({
  label,
  title,
  sub,
  actions,
  badgeText = "'27",
}: {
  label: string;
  title: string;
  sub: string;
  actions?: ReactNode;
  badgeText?: string;
}) {
  return (
    <section className="relative flex min-h-[76svh] w-full items-end overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-40">
      <div className="mx-auto grid w-full max-w-[1500px] items-end gap-12 px-5 sm:px-10 lg:grid-cols-[1.45fr_0.55fr] lg:px-16">
        <div>
          <RevealBlock variant="pop">
            <span className="label inline-flex items-center gap-2 rounded-full border border-[var(--ink)]/20 bg-[var(--paper)] px-3.5 py-1.5 text-[var(--crimson)]">
              <span className="h-2 w-2 rounded-full bg-[var(--crimson)]" />
              {label}
            </span>
          </RevealBlock>

          <SplitHeading
            as="h1"
            text={title}
            delay={0.05}
            className="mt-6 font-display text-[clamp(38px,6.2vw,96px)] leading-[0.9] tracking-[-0.04em] text-[var(--ink)]"
          />

          <p className="mt-6 max-w-xl text-base font-medium leading-relaxed text-[var(--ink)]/90 sm:text-[19px]">
            {sub}
          </p>

          {actions && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {actions}
            </div>
          )}
        </div>

        <RevealBlock
          variant="pop"
          delay={0.12}
          className="hidden items-center justify-end lg:flex"
        >
          <div className="relative grid h-52 w-52 place-items-center rounded-full border-[3px] border-[var(--ink)] bg-[var(--sun)] shadow-[0_10px_0_0_var(--ink)]">
            <span className="spin-slow absolute inset-3 rounded-full border-2 border-dashed border-[var(--ink)]/35" />
            <span className="font-display text-5xl text-[var(--ink)]">
              {badgeText}
            </span>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
