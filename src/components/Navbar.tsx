"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { TransitionLink } from "./PageTransition";

const NAV_ITEMS = [
  { href: "/", num: "01", label: "Home" },
  { href: "/event", num: "02", label: "The Event" },
  { href: "/timeline", num: "03", label: "Timeline" },
  { href: "/sponsors", num: "04", label: "Sponsors" },
  { href: "/problem-statements", num: "05", label: "PS Vault" },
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
      <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-10 lg:px-16">
        <TransitionLink
          href="/"
          className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0b0618]/85 px-3.5 py-1.5 text-[var(--cream)] shadow-md backdrop-blur-md"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--crimson)] font-display text-[10px] text-[var(--cream)]">
            C27
          </span>
          <span className="font-mono text-[11px] font-semibold tracking-widest uppercase">
            / 2.7
          </span>
        </TransitionLink>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 rounded-full border border-white/15 bg-[#0b0618]/85 px-5 py-2 text-[var(--cream)] shadow-md backdrop-blur-md lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <TransitionLink
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`font-mono text-[11px] font-semibold tracking-wider uppercase transition-colors ${
                  active
                    ? "text-[var(--sun)]"
                    : "text-[var(--cream)]/75 hover:text-[var(--sun)]"
                }`}
              >
                <span className="mr-1 text-[var(--sun)]/80">{item.num}</span>
                {item.label}
              </TransitionLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#register-placeholder"
            onClick={(e) => e.preventDefault()}
            title="Replace with [REGISTER LINK]"
            className="rounded-full border border-[var(--sun)]/60 bg-[#0b0618]/85 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-[var(--sun)] uppercase shadow-md backdrop-blur-md transition-colors hover:bg-[var(--sun)] hover:text-[var(--ink)] sm:px-4 sm:py-2 sm:text-[11px]"
          >
            [ REGISTER LINK ↗ ]
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-[#0b0618]/85 text-[var(--cream)] shadow-md backdrop-blur-md lg:hidden"
          >
            <span className="font-mono text-xs">{menuOpen ? "✕" : "≡"}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav"
          className="mx-5 rounded-2xl border border-white/15 bg-[#0b0618]/95 p-5 text-[var(--cream)] backdrop-blur-xl lg:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between border-b border-white/10 pb-2 font-mono text-xs uppercase ${
                    active ? "text-[var(--sun)]" : ""
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[var(--sun)]">{item.num}</span>
                </TransitionLink>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
