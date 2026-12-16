"use client";

import { useEffect, useId, useRef, useState } from "react";

const LINKS = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

type Props = {
  /** Path of the homepage when the header sits on another page (e.g. a case study), so links go back to its sections. */
  home?: string;
};

export default function Header({ home = "" }: Props) {
  // Every page ends with the "Let's talk" footer, so Contact always stays on the page.
  const hrefOf = (href: string) => (href === "#contact" ? href : home + href);
  const menuRef = useRef<HTMLDialogElement>(null);
  const menuId = useId();

  const openMenu = () => menuRef.current?.showModal();
  const closeMenu = () => menuRef.current?.close();

  // Close with a short fade (the links blur away, then the menu), so it feels intentional.
  // Used by the cross and Escape; links close at once so the page can scroll to them.
  const closing = useRef(false);
  const closeMenuAnimated = () => {
    const menu = menuRef.current;
    if (!menu || closing.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      menu.close();
      return;
    }
    closing.current = true;
    menu.classList.add("is-closing");
    window.setTimeout(() => {
      menu.close();
      menu.classList.remove("is-closing");
    }, 260);
  };

  // When the menu closes, the menu button's lines uncross from the X (Thomas, 2026-12-15).
  const [uncrossing, setUncrossing] = useState(false);
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    // After an animated close the X has already uncrossed inside the menu.
    // The close event fires after close(), so the flag is reset here.
    const onClose = () => {
      if (!closing.current) setUncrossing(true);
      closing.current = false;
    };
    const onCancel = (event: Event) => {
      event.preventDefault();
      closeMenuAnimated();
    };
    menu.addEventListener("close", onClose);
    menu.addEventListener("cancel", onCancel);
    return () => {
      menu.removeEventListener("close", onClose);
      menu.removeEventListener("cancel", onCancel);
    };
  }, []);

  // Hide the header while scrolling down, bring it back as soon as the visitor scrolls up
  // (Thomas, 2026-11-16). Always shown near the top of the page.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const delta = y - lastY;
      if (y < 100) setHidden(false);
      else if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
      if (Math.abs(delta) > 6 || y < 100) lastY = y;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The full-screen menu only exists on phones; close it if the window grows past that.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const onChange = () => wide.matches && menuRef.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <header className={`v2-header v2-site-header${hidden ? " is-hidden" : ""}`}>
      <a href={home || "#top"} className="v2-header__name">
        Thomas Rackowe Cork
      </a>

      <nav aria-label="Main" className="v2-header__nav">
        <ul>
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={hrefOf(link.href)}>{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <button
        type="button"
        className={`v2-menu-button${uncrossing ? " is-uncrossing" : ""}`}
        onClick={openMenu}
        onAnimationEnd={() => setUncrossing(false)}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-controls={menuId}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>

      <dialog ref={menuRef} id={menuId} className="v2-menu" aria-label="Menu">
        <div className="v2-header">
          <a href={home || "#top"} className="v2-header__name" onClick={closeMenu}>
            Thomas Rackowe Cork
          </a>
          <button type="button" className="v2-menu__close" onClick={closeMenuAnimated} aria-label="Close menu">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main" className="v2-menu__links">
          <ul>
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={hrefOf(link.href)} onClick={closeMenu}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

      </dialog>
    </header>
  );
}
