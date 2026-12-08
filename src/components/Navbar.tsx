"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { TransitionLink } from "./PageTransition";
import { EVENT_META } from "@/lib/eventData";

const NAV_ITEMS = [
  { href: "/", num: "01", label: "Home" },
  { href: "/event", num: "02", label: "The Event" },
  { href: "/timeline", num: "03", label: "Timeline" },
  { href: "/sponsors", num: "04", label: "Sponsors" },
  { href: "/contact", num: "05", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {/* Unified Desi Signage Header Band */}
      <div className="border-b-2 border-[var(--mustard)] bg-[#24201E]/95 text-[var(--cream)]">
        <div className="mx-auto flex h-[64px] max-w-[1500px] items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-10 lg:px-16">
          {/* Prominent Thiran & Event Logos */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <a
              href={EVENT_META.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sri Eshwar Thiran 2027"
              className="flex shrink-0 items-center rounded-[5px] border border-[var(--mustard)]/50 bg-[#181513] px-2 py-1 transition-colors hover:border-[var(--mustard)]"
            >
              <img
                src="/images/thiran-logo.png"
                alt="Sri Eshwar Thiran 2027"
                className="h-8 w-auto object-contain sm:h-10"
              />
            </a>
            <TransitionLink
              href="/"
              aria-label={`${EVENT_META.name} home`}
              className="flex shrink-0 items-center gap-2.5 rounded-[5px] border border-[var(--mustard)]/70 bg-[var(--paper)] px-2.5 py-1 transition-colors hover:border-[var(--mustard)] hover:bg-[var(--cream)]"
            >
              <img
                src="/images/logo.png"
                alt={EVENT_META.name}
                className="h-8 w-auto object-contain sm:h-10"
              />
            </TransitionLink>
          </div>

          {/* Desktop Signage Rail */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-2.5"
          >
            {NAV_ITEMS.map((item, idx) => {
              const active = isActive(item.href);
              return (
                <div key={item.href} className="flex shrink-0 items-center gap-0.5 xl:gap-2.5">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="text-[9px] text-[var(--mustard)]/45 select-none"
                    >
                      ◆
                    </span>
                  )}
                  <TransitionLink
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-1.5 whitespace-nowrap rounded-[4px] px-2.5 py-1.5 text-[12px] font-bold tracking-[0.08em] uppercase transition-colors xl:gap-2 xl:px-3 xl:text-[13px] ${
                      active
                        ? "bg-[var(--mustard)] text-[var(--charcoal)]"
                        : "text-[var(--cream)]/90 hover:bg-white/8 hover:text-[var(--mustard)]"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-extrabold ${
                        active
                          ? "text-[var(--vermilion)]"
                          : "text-[var(--mustard)]/85 group-hover:text-[var(--mustard)]"
                      }`}
                    >
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-[2px] left-2 right-2 h-[2px] bg-[var(--vermilion)]"
                      />
                    )}
                  </TransitionLink>
                </div>
              );
            })}
          </nav>

          {/* Strong Registration + Ticket CTA + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={EVENT_META.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-[5px] border-2 border-[var(--mustard)] bg-transparent px-3 py-1.5 text-[12px] font-extrabold tracking-[0.08em] text-[var(--mustard)] uppercase transition-colors hover:bg-[var(--mustard)] hover:text-[var(--charcoal)] sm:inline-flex"
            >
              <span>{EVENT_META.ticketLabel}</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={EVENT_META.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-[5px] border-2 border-[var(--mustard)] bg-[var(--vermilion)] px-3.5 py-1.5 text-[12px] font-extrabold tracking-[0.09em] text-[var(--cream)] uppercase transition-colors hover:bg-[var(--mustard)] hover:text-[var(--charcoal)] xl:px-5 xl:text-[13px]"
            >
              <span aria-hidden="true" className="text-[9px] leading-none">
                ◆
              </span>
              <span>{EVENT_META.registerLabel}</span>
              <span aria-hidden="true">↗</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              className="grid h-[42px] w-[42px] place-items-center rounded-[5px] border-2 border-[var(--mustard)] bg-transparent text-[var(--mustard)] transition-colors hover:bg-[var(--mustard)] hover:text-[var(--charcoal)] lg:hidden"
            >
              <span className="text-base font-black">{menuOpen ? "✕" : "≡"}</span>
            </button>
          </div>
        </div>

        {/* Sleek Tricolour Street Signage Pinstripe */}
        <div aria-hidden="true" className="grid h-[3px] w-full grid-cols-3">
          <span className="bg-[var(--vermilion)]" />
          <span className="bg-[var(--mustard)]" />
          <span className="bg-[var(--teal)]" />
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav"
          className="border-b-2 border-[var(--mustard)] bg-[var(--charcoal)] px-4 pb-5 pt-3 text-[var(--cream)] lg:hidden"
        >
          <div className="mx-auto flex max-w-[1500px] flex-col divide-y divide-white/10">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[46px] items-center justify-between px-3 py-2.5 text-sm font-bold tracking-[0.09em] uppercase transition-colors ${
                    active
                      ? "bg-[var(--mustard)] text-[var(--charcoal)]"
                      : "text-[var(--cream)] hover:bg-white/5 hover:text-[var(--mustard)]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`text-xs font-extrabold ${
                        active ? "text-[var(--vermilion)]" : "text-[var(--mustard)]"
                      }`}
                    >
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <span aria-hidden="true" className="text-xs">
                    {active ? "◆" : "→"}
                  </span>
                </TransitionLink>
              );
            })}
            <a
              href={EVENT_META.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex min-h-[46px] items-center justify-between rounded-[5px] border border-[var(--mustard)]/60 px-3 py-2.5 text-sm font-extrabold tracking-[0.09em] text-[var(--mustard)] uppercase transition-colors hover:bg-[var(--mustard)] hover:text-[var(--charcoal)] sm:hidden"
            >
              <span>{EVENT_META.ticketLabel} · Jan 28 Thiran Pass</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
