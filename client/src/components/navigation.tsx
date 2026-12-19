import React, { useState } from "react";
import { Menu, X } from "lucide-react";

const navigation = [
  ["/about", "About"],
  ["/career", "Career"],
  ["/case-studies", "Case studies"],
  ["/blog", "Writing"],
  ["/innovation-lab", "Innovation Lab"],
  ["/research", "Research"],
  ["/contact", "Contact"],
  ["/resume", "Résumé"],
] as const;

export function Navigation({ skipLink = false }: { skipLink?: boolean }) {
  const [open, setOpen] = useState(false);
  const currentPath = typeof window === "undefined" ? undefined : window.location.pathname.replace(/\/$/, "");
  return (
    <header className="folio-header" data-testid="navigation-header">
      {skipLink && <a className="folio-skip" href="#main-content">Skip to content</a>}
      <div className="folio-bar">
        <a className="folio-brand" href="/"><i aria-hidden="true">FR</i>Fasih ur Rehman</a>
        <button className="folio-menu" aria-label={open ? "Close menu" : "Open menu"} aria-controls="folio-nav"
          aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav id="folio-nav" aria-label="Main navigation" data-open={open} onClick={() => setOpen(false)}
          onKeyDown={event => { if (event.key === "Escape") { setOpen(false); document.querySelector<HTMLButtonElement>(".folio-menu")?.focus(); } }}>
          {navigation.map(([href, label]) => (
            <a key={href} href={href} className={href === "/resume" ? "resume-link" : undefined}
              aria-current={currentPath === href ? "page" : href === "/blog" && currentPath?.startsWith("/blog/") ? "location" : undefined}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
