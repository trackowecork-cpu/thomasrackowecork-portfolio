"use client";

import { useLayoutEffect } from "react";

/*
 * First-visit intro (Thomas, 2026-12-15). A bold greeting, "Hi, I’m Thomas." with his portrait,
 * in the dusty blue of his photo background, then the hero line rises word by word straight into
 * its final place (it moves only once) and the header and work fade in. Once per browser
 * session, only on the homepage. Any scroll, click, touch or key press skips to the end. With
 * reduced motion there is no intro. The page text is there from the start, so screen readers
 * and search read it as usual; the greeting itself is decorative.
 *
 * Two versions for Thomas to compare (preview with ?intro=field or ?intro=outline; either
 * parameter replays the intro on every load):
 *  - field (default): a full-screen blue field; the two lines rise from behind a mask with the
 *    portrait set into the first line; then the field splits open, top half up, bottom half down.
 *  - outline: on the dark page the name is drawn in blue outline, fills left to right, the
 *    portrait rises in front of the letters, then a circle opens through it onto the site.
 *
 * INTRO_SCRIPT runs before first paint and sets .v2-intro and data-intro on <html> when the intro
 * should play. A safety timer in the script removes the class if this component never loads.
 */

const SEEN_KEY = "v2-intro-seen";

const TIMING = {
  field: { out: 2300, line: 2750 },
  outline: { out: 2700, line: 3000 },
} as const;
const SETTLE_AT_MS = 1300; // after the line starts: header and work begin to fade in
const FINISH_MS = 1200; // after settle: fade done, every word landed (150ms + 18 x 55ms + 1000ms)

export const INTRO_SCRIPT = `try{var p=location.pathname,q=new URLSearchParams(location.search).get("intro"),v=q==="outline"?"outline":"field";if((p==="/"||p==="/v2")&&(q||!sessionStorage.getItem("${SEEN_KEY}"))&&matchMedia("(prefers-reduced-motion: no-preference)").matches){var d=document.documentElement;d.classList.add("v2-intro");d.setAttribute("data-intro",v);setTimeout(function(){d.classList.remove("v2-intro","v2-intro--run","v2-intro--settle","v2-intro--out")},9000)}}catch(e){}`;

export default function HeroIntro() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("v2-intro")) return;
    const variant = root.getAttribute("data-intro") === "outline" ? "outline" : "field";
    const t = TIMING[variant];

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

    timers.push(window.setTimeout(() => root.classList.add("v2-intro--out"), t.out));
    timers.push(window.setTimeout(() => root.classList.add("v2-intro--run"), t.line));
    timers.push(
      window.setTimeout(() => {
        root.classList.add("v2-intro--settle");
        timers.push(window.setTimeout(finish, FINISH_MS));
      }, t.line + SETTLE_AT_MS),
    );
    return finish;
  }, []);

  // Decorative: the name is in the header and the portrait in About for everyone.
  return (
    <div className="v2-greet" aria-hidden="true">
      {/* Field version: two halves that split open, one line in each. */}
      <div className="v2-greet__field">
        <div className="v2-greet__half v2-greet__half--top">
          <span className="v2-greet__mask">
            <span className="v2-greet__line">
              Hi, I’m
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="v2-greet__tile" src="/v2/thomas-cutout.webp" alt="" width={360} height={360} />
            </span>
          </span>
        </div>
        <div className="v2-greet__half v2-greet__half--bottom">
          <span className="v2-greet__mask">
            <span className="v2-greet__line v2-greet__line--2">Thomas.</span>
          </span>
        </div>
      </div>

      {/* Outline version: outline, fill wiping over it, portrait in front. */}
      <div className="v2-greet__outline">
        <p className="v2-greet__name">
          <span className="v2-greet__stroke">
            Hi, I’m
            <br />
            Thomas.
          </span>
          <span className="v2-greet__fill">
            Hi, I’m
            <br />
            Thomas.
          </span>
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="v2-greet__portrait" src="/v2/thomas-cutout.webp" alt="" width={720} height={720} />
      </div>
    </div>
  );
}
