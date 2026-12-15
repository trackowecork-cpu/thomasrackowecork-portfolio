"use client";

import { useLayoutEffect } from "react";

/*
 * First-visit intro (Thomas, 2026-12-15). A full-screen dusty-blue field (the blue of his
 * portrait background) with one heavy line, "Hi, I’m [portrait] Thomas.", rising from behind a
 * mask; then the hero line rises word by word straight into its final place (it moves only
 * once) and the header and work fade in. Once per browser session, only on the homepage. Any
 * scroll, click, touch or key press skips to the end. With reduced motion there is no intro.
 * The page text is there from the start, so screen readers and search read it as usual; the
 * greeting itself is decorative.
 *
 * Once the tile with his portrait is in and has held, the field splits open, top half up,
 * bottom half down. (A flipbook of other photos and a tile that grew into the site were both
 * REJECTED, Thomas 2026-12-15.)
 * Tile: his cut-out on a blue one shade deeper than the field, tone on tone (Thomas 2026-12-15;
 * paper washed him out, terracotta was not in keeping, near-black too harsh, no box too small).
 * Preview: any ?intro= parameter replays the intro on every load.
 *
 * INTRO_SCRIPT runs before first paint and sets .v2-intro on <html>
 * when the intro should play. A safety timer removes the class if this component never loads.
 */

const SEEN_KEY = "v2-intro-seen";

const OUT_MS = 2700; // the tile has revealed (~1550ms) and the greeting has held
const LINE_MS = 3150; // the hero line starts rising in place
const SETTLE_AT_MS = 1300; // after the line starts: header and work begin to fade in
const FINISH_MS = 1200; // after settle: fade done, every word landed (150ms + 18 x 55ms + 1000ms)

export const INTRO_SCRIPT = `try{var p=location.pathname,s=new URLSearchParams(location.search),q=s.get("intro");if((p==="/"||p==="/v2")&&(q||!sessionStorage.getItem("${SEEN_KEY}"))&&matchMedia("(prefers-reduced-motion: no-preference)").matches){var d=document.documentElement;d.classList.add("v2-intro");setTimeout(function(){d.classList.remove("v2-intro","v2-intro--go","v2-intro--run","v2-intro--settle","v2-intro--out")},11000)}}catch(e){}`;

export default function HeroIntro() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("v2-intro")) return;

    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}

    window.scrollTo(0, 0);

    const timers: number[] = [];
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      removeListeners();
      root.classList.remove("v2-intro", "v2-intro--go", "v2-intro--run", "v2-intro--settle", "v2-intro--out");
    };

    // Skip: jump straight to the finished page (the skip class stays, so words never replay).
    const skip = () => {
      root.classList.add("v2-intro--skip");
      finish();
    };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const removeListeners = () => events.forEach((e) => window.removeEventListener(e, skip));
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }));

    // Start the greeting only once the page is interactive, the font is in and the portrait is
    // decoded. CSS keeps the greeting paused until --go: if its clock ran from first paint, on a
    // real connection the rise was over before anyone saw it (Thomas, 2026-12-15).
    const start = () => {
      if (done) return;
      root.classList.add("v2-intro--go");
      timers.push(window.setTimeout(() => root.classList.add("v2-intro--out"), OUT_MS));
      timers.push(window.setTimeout(() => root.classList.add("v2-intro--run"), LINE_MS));
      timers.push(
        window.setTimeout(() => {
          root.classList.add("v2-intro--settle");
          timers.push(window.setTimeout(finish, FINISH_MS));
        }, LINE_MS + SETTLE_AT_MS),
      );
    };
    const img = document.querySelector<HTMLImageElement>(".v2-greet__img");
    const ready = Promise.all([
      document.fonts?.ready,
      img?.decode().catch(() => undefined),
    ]);
    // Never wait more than a moment: start anyway after 1.2s.
    Promise.race([ready, new Promise((r) => window.setTimeout(r, 1200))]).then(() =>
      requestAnimationFrame(() => requestAnimationFrame(start)),
    );
    return finish;
  }, []);

  // Decorative: the name is in the header and the portrait in About for everyone.
  return (
    <div className="v2-greet" aria-hidden="true">
      <div className="v2-greet__half v2-greet__half--top">
        <span className="v2-greet__mask">
          <span className="v2-greet__line">
            <span className="v2-greet__word">Hi, I’m</span>
            <span className="v2-greet__tile">
                {/* eslint-disable @next/next/no-img-element */}
                <img className="v2-greet__img" src="/v2/intro/thomas-tile-2.webp" alt="" />
                {/* eslint-enable @next/next/no-img-element */}
            </span>
            <span className="v2-greet__word">Thomas.</span>
          </span>
        </span>
      </div>
      <div className="v2-greet__half v2-greet__half--bottom" />
    </div>
  );
}
