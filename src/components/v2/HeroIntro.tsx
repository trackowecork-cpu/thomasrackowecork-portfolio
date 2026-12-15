"use client";

import { Fragment, useLayoutEffect, type CSSProperties } from "react";

/*
 * First-visit intro (Thomas, 2026-12-15, after billysweeney.com).
 * "Hi, I’m Thomas." forms in the centre and blurs away (Thomas's idea), then the hero line forms word by word in the middle of an empty screen, then glides into its
 * place while the menu and work fade in. Your name stays in its corner throughout. About 5.5s, once per browser session, only on the
 * homepage. Any scroll, click, touch or key press skips to the end. With reduced motion there
 * is no intro. The text is in the page from the start, so screen readers and search read it as usual.
 *
 * INTRO_SCRIPT runs before first paint and adds .v2-intro to <html> when the intro should play;
 * this component then runs it. A safety timer in the script removes the class if this never loads.
 */

const SEEN_KEY = "v2-intro-seen";
const GREETING = ["Hi,", "I’m", "Thomas."];
const GREET_OUT_MS = 1700; // greeting formed (150ms + 2 x 90ms + 1000ms) and read; it blurs away
const LINE_START_MS = 2000; // the hero line starts forming as the greeting clears
const FORM_MS = 2100; // line formed (intro CSS: 150ms + 17 x 55ms stagger + 1000ms)
const HOLD_MS = 300; // the whole line, alone
const SETTLE_MS = 1100; // glide into place

export const INTRO_SCRIPT = `try{var p=location.pathname;if((p==="/"||p==="/v2")&&!sessionStorage.getItem("${SEEN_KEY}")&&matchMedia("(prefers-reduced-motion: no-preference)").matches){var d=document.documentElement;d.classList.add("v2-intro");setTimeout(function(){d.classList.remove("v2-intro","v2-intro--run","v2-intro--settle")},8000)}}catch(e){}`;

export default function HeroIntro() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const h1 = document.getElementById("v2-headline");
    if (!root.classList.contains("v2-intro") || !h1) return;

    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}

    // Start centred in the window and a touch larger, without spilling past the margins.
    const rect = h1.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = Math.max(20, rect.left);
    const scale = Math.min(1.12, (vw - margin * 2) / rect.width);
    const dx = vw / 2 - (rect.left + rect.width / 2);
    const dy = vh / 2 - (rect.top + rect.height / 2);
    h1.style.transformOrigin = "50% 50%";
    h1.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    window.scrollTo(0, 0);

    const timers: number[] = [];
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      removeListeners();
      h1.style.transition = "";
      h1.style.transform = "";
      h1.style.transformOrigin = "";
      root.classList.remove("v2-intro", "v2-intro--run", "v2-intro--settle", "v2-intro--greet-out");
    };

    const settle = () => {
      root.classList.add("v2-intro--settle");
      h1.style.transition = `transform ${SETTLE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`;
      h1.style.transform = "none";
      timers.push(window.setTimeout(finish, SETTLE_MS + 50));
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
    timers.push(window.setTimeout(settle, LINE_START_MS + FORM_MS + HOLD_MS));
    return finish;
  }, []);

  // The greeting only exists in the intro (CSS shows it under .v2-intro). The name is in the
  // header for everyone, so this copy is hidden from screen readers.
  return (
    <div className="v2-intro-greeting" aria-hidden="true">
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
