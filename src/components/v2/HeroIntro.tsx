"use client";

import { Fragment, useLayoutEffect, type CSSProperties } from "react";

/*
 * First-visit intro (Thomas, 2026-12-15, after billysweeney.com).
 * His portrait and "Hi, I’m Thomas." form in the centre and blur away together (Thomas's idea),
 * then the hero line rises word by word straight into its final place, the same entrance as a
 * refresh, so it moves only once and can be read in one go (Thomas, 2026-12-15). The header and
 * work fade in as the line finishes. About 4.5s, once per browser session, only on the homepage. Any scroll, click, touch or key press skips to the end. With reduced motion there
 * is no intro. The text is in the page from the start, so screen readers and search read it as usual.
 *
 * INTRO_SCRIPT runs before first paint and adds .v2-intro to <html> when the intro should play;
 * this component then runs it. A safety timer in the script removes the class if this never loads.
 */

const SEEN_KEY = "v2-intro-seen";
const GREETING = ["Hi,", "I’m", "Thomas."];
const GREET_OUT_MS = 1700; // greeting formed (150ms + 2 x 90ms + 1000ms) and read; it blurs away
const LINE_START_MS = 2000; // the hero line starts rising in place as the greeting clears
const SETTLE_AT_MS = 1300; // after the line starts: header and work begin to fade in
const FINISH_MS = 1200; // after settle: fade done, and every word has landed (150ms + 18 x 55ms + 1000ms)

export const INTRO_SCRIPT = `try{var p=location.pathname;if((p==="/"||p==="/v2")&&!sessionStorage.getItem("${SEEN_KEY}")&&matchMedia("(prefers-reduced-motion: no-preference)").matches){var d=document.documentElement;d.classList.add("v2-intro");setTimeout(function(){d.classList.remove("v2-intro","v2-intro--run","v2-intro--settle")},8000)}}catch(e){}`;

export default function HeroIntro() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const h1 = document.getElementById("v2-headline");
    if (!root.classList.contains("v2-intro") || !h1) return;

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
      root.classList.remove("v2-intro", "v2-intro--run", "v2-intro--settle", "v2-intro--greet-out");
    };

    const settle = () => {
      root.classList.add("v2-intro--settle");
      timers.push(window.setTimeout(finish, FINISH_MS));
    };

    // Skip: jump straight to the finished page (the skip class stays, so words never replay).
    const skip = () => {
      root.classList.add("v2-intro--skip");
      finish();
    };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const removeListeners = () => events.forEach((e) => window.removeEventListener(e, skip));
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }));

    timers.push(window.setTimeout(() => root.classList.add("v2-intro--greet-out"), GREET_OUT_MS));
    timers.push(window.setTimeout(() => root.classList.add("v2-intro--run"), LINE_START_MS));
    timers.push(window.setTimeout(settle, LINE_START_MS + SETTLE_AT_MS));
    return finish;
  }, []);

  // The greeting only exists in the intro (CSS shows it under .v2-intro). The name is in the
  // header and the portrait in About for everyone, so this brief copy is hidden from screen
  // readers. Same file as the About portrait, so the browser loads it once.
  return (
    <div className="v2-intro-greeting" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="v2-intro-greeting__photo"
        src="/v2/thomas-portrait-4.jpg"
        alt=""
        width={160}
        height={160}
        fetchPriority="high"
        decoding="async"
      />
      <p>
        {GREETING.map((word, i) => (
          <Fragment key={i}>
            <span className="v2-intro-greeting__word" style={{ "--i": i } as CSSProperties}>
              {word}
            </span>{" "}
          </Fragment>
        ))}
      </p>
    </div>
  );
}
