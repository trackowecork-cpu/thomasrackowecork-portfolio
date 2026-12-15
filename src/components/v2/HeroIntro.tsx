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
 * Flipbook (Thomas, 2026-12-15): once the tile is in, it flicks through a few photos before
 * landing on the portrait; then the field splits open, top half up, bottom half down.
 * Preview: any ?intro= parameter replays the intro on every load; &tile=peach swaps the
 * paper colour behind him in the tile. (A tile that grew into the site was REJECTED.)
 *
 * INTRO_SCRIPT runs before first paint and sets .v2-intro, data-intro and data-tile on <html>
 * when the intro should play. A safety timer removes the class if this component never loads.
 */

const SEEN_KEY = "v2-intro-seen";

const FLIP_START_MS = 1500; // the tile has finished revealing
const FLIP_STEP_MS = 280; // each photo, long enough to register
const OUT_MS = 3400; // after the last photo has landed and held
const LINE_MS = 3850; // the hero line starts rising in place
const SETTLE_AT_MS = 1300; // after the line starts: header and work begin to fade in
const FINISH_MS = 1200; // after settle: fade done, every word landed (150ms + 18 x 55ms + 1000ms)

const FLIP_FRAMES = ["/v2/intro/flip-1.jpg", "/v2/intro/flip-2.jpg", "/v2/intro/flip-3.jpg", "/v2/intro/flip-4.jpg"];

export const INTRO_SCRIPT = `try{var p=location.pathname,s=new URLSearchParams(location.search),q=s.get("intro"),v="flip",t=s.get("tile")==="peach"?"peach":"paper";if((p==="/"||p==="/v2")&&(q||!sessionStorage.getItem("${SEEN_KEY}"))&&matchMedia("(prefers-reduced-motion: no-preference)").matches){var d=document.documentElement;d.classList.add("v2-intro");d.setAttribute("data-intro",v);d.setAttribute("data-tile",t);setTimeout(function(){d.classList.remove("v2-intro","v2-intro--run","v2-intro--settle","v2-intro--out")},9500)}}catch(e){}`;

export default function HeroIntro() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("v2-intro")) return;
    const tile = document.querySelector<HTMLElement>(".v2-greet__tile");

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

    // Flipbook, run from here (not CSS) so it starts once the page is up and every photo has
    // been asked for; data-frame on the tile picks which photo shows, then it lands on the portrait.
    FLIP_FRAMES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    FLIP_FRAMES.forEach((_, i) => {
      timers.push(window.setTimeout(() => tile?.setAttribute("data-frame", String(i)), FLIP_START_MS + i * FLIP_STEP_MS));
    });
    timers.push(
      window.setTimeout(() => tile?.removeAttribute("data-frame"), FLIP_START_MS + FLIP_FRAMES.length * FLIP_STEP_MS),
    );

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
                <img className="v2-greet__img v2-greet__img--paper" src="/v2/intro/tile-paper.jpg" alt="" />
                <img className="v2-greet__img v2-greet__img--peach" src="/v2/intro/tile-peach.jpg" alt="" />
                {FLIP_FRAMES.map((src, i) => (
                  <img key={src} className="v2-greet__img v2-greet__flip" data-i={i} src={src} alt="" />
                ))}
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
