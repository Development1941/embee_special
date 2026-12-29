"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SignOut } from "./platform/Actions";

const links = [
  { href: "/#process", label: "How it works" },
  { href: "/#situations", label: "Situations" },
  { href: "/who-sees-what", label: "Privacy" },
  { href: "/questions", label: "Questions" },
];

export default function Header({ home }: { home?: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-name">Embee</span>
          <span className="brand-sub">Special Situations</span>
        </Link>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span className={`burger ${open ? "is-open" : ""}`} aria-hidden="true" />
        </button>
        <nav id="site-nav" className={`nav ${open ? "is-open" : ""}`} aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          {home ? (
            <>
              <SignOut />
              <Link href={home} className="btn btn-light btn-sm" onClick={() => setOpen(false)}>
                {home === "/admin" ? "Admin" : "Dashboard"}
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" aria-current={pathname === "/login" ? "page" : undefined} onClick={() => setOpen(false)}>
                Sign in
              </Link>
              <Link href="/register" className="btn btn-light btn-sm" onClick={() => setOpen(false)}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
