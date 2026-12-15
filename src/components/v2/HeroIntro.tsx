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
 * Preview: any ?intro= parameter replays the intro on every load; &tile=<name> (see TILES)
 * tries another colour behind him in the tile (Thomas 2026-12-15: paper washed him out).
 *
 * INTRO_SCRIPT runs before first paint and sets .v2-intro, data-intro and --greet-tile on <html>
 * when the intro should play. A safety timer removes the class if this component never loads.
 */

const SEEN_KEY = "v2-intro-seen";

// Colours to try behind the portrait cut-out, by ?tile= name. Default blue = a shade deeper than
// the field, tone on tone (Thomas 2026-12-15: paper washed him out, terracotta not in keeping,
// near-black too harsh).
const TILES: Record<string, string> = {
  blue: "#8da3b8",
  ink: "#121211",
  terracotta: "#c8775a",
  caramel: "#d29a62",
  peach: "#eac4a8",
  butter: "#dcc98f",
  sage: "#9fa898",
  olive: "#6f7350",
  teal: "#2f5e63",
  navy: "#2b3a55",
  paper: "#ece8e1",
  none: "transparent",
};

const OUT_MS = 2700; // the tile has revealed (~1550ms) and the greeting has held
const LINE_MS = 3150; // the hero line starts rising in place
const SETTLE_AT_MS = 1300; // after the line starts: header and work begin to fade in
const FINISH_MS = 1200; // after settle: fade done, every word landed (150ms + 18 x 55ms + 1000ms)

export const INTRO_SCRIPT = `try{var p=location.pathname,s=new URLSearchParams(location.search),q=s.get("intro"),v="field",c=${JSON.stringify(TILES)},t=c[s.get("tile")]||c.blue;if((p==="/"||p==="/v2")&&(q||!sessionStorage.getItem("${SEEN_KEY}"))&&matchMedia("(prefers-reduced-motion: no-preference)").matches){var d=document.documentElement;d.classList.add("v2-intro");d.setAttribute("data-intro",v);d.style.setProperty("--greet-tile",t);if(t==="transparent")d.setAttribute("data-tile","none");setTimeout(function(){d.classList.remove("v2-intro","v2-intro--run","v2-intro--settle","v2-intro--out")},9500)}}catch(e){}`;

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
      root.classList.remove("v2-intro", "v2-intro--run", "v2-intro--settle", "v2-intro--out");
    };

    // Skip: jump straight to the finished page (the skip class stays, so words never replay).
    const skip = () => {
      root.classList.add("v2-intro--skip");
      finish();
    };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const removeListeners = () => events.forEach((e) => window.removeEventListener(e, skip));
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }));

    timers.push(window.setTimeout(() => root.classList.add("v2-intro--out"), OUT_MS));
    timers.push(window.setTimeout(() => root.classList.add("v2-intro--run"), LINE_MS));
    timers.push(
      window.setTimeout(() => {
        root.classList.add("v2-intro--settle");
        timers.push(window.setTimeout(finish, FINISH_MS));
      }, LINE_MS + SETTLE_AT_MS),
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
                <img className="v2-greet__img v2-greet__img--bust" src="/v2/thomas-cutout.webp" alt="" />
                <img className="v2-greet__img v2-greet__img--head" src="/v2/intro/thomas-head.webp" alt="" />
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
