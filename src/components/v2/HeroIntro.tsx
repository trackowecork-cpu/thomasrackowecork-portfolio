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
 * Versions for Thomas to compare (any ?intro= parameter replays the intro on every load):
 *  - ?intro=grow (default): the portrait tile grows to fill the screen, then the site appears
 *    from inside it.
 *  - ?intro=flip: the tile flicks through a few photos before landing on the portrait; then the
 *    field splits open, top half up, bottom half down.
 *  - &tile=paper (default) or &tile=peach: colour behind him in the tile.
 *
 * INTRO_SCRIPT runs before first paint and sets .v2-intro, data-intro and data-tile on <html>
 * when the intro should play. A safety timer removes the class if this component never loads.
 */

const SEEN_KEY = "v2-intro-seen";

const TIMING = {
  grow: { out: 2300, line: 3350 },
  flip: { out: 2700, line: 3150 },
} as const;
const GROW_MS = 900; // tile to full screen
const SETTLE_AT_MS = 1300; // after the line starts: header and work begin to fade in
const FINISH_MS = 1200; // after settle: fade done, every word landed (150ms + 18 x 55ms + 1000ms)

const FLIP_FRAMES = ["/v2/intro/flip-1.jpg", "/v2/intro/flip-2.jpg", "/v2/intro/flip-3.jpg", "/v2/intro/flip-4.jpg"];

export const INTRO_SCRIPT = `try{var p=location.pathname,s=new URLSearchParams(location.search),q=s.get("intro"),v=q==="flip"?"flip":"grow",t=s.get("tile")==="peach"?"peach":"paper";if((p==="/"||p==="/v2")&&(q||!sessionStorage.getItem("${SEEN_KEY}"))&&matchMedia("(prefers-reduced-motion: no-preference)").matches){var d=document.documentElement;d.classList.add("v2-intro");d.setAttribute("data-intro",v);d.setAttribute("data-tile",t);setTimeout(function(){d.classList.remove("v2-intro","v2-intro--run","v2-intro--settle","v2-intro--out","v2-intro--gone")},9500)}}catch(e){}`;

export default function HeroIntro() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("v2-intro")) return;
    const variant = root.getAttribute("data-intro") === "flip" ? "flip" : "grow";
    const t = TIMING[variant];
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
      root.classList.remove("v2-intro", "v2-intro--run", "v2-intro--settle", "v2-intro--out", "v2-intro--gone");
    };

    // Grow: the tile leaves the line and expands from where it sits to the whole screen.
    const grow = () => {
      if (!tile) return;
      const r = tile.getBoundingClientRect();
      // A finished transform animation on the line would trap the fixed tile inside it.
      const line = tile.closest<HTMLElement>(".v2-greet__line");
      if (line) line.style.animation = "none";
      Object.assign(tile.style, {
        position: "fixed",
        left: `${r.left}px`,
        top: `${r.top}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
        margin: "0",
        zIndex: "2",
      });
      // Keep the line's spacing where the tile was.
      const spacer = document.querySelector<HTMLElement>(".v2-greet__spacer");
      if (spacer) spacer.style.width = `${r.width}px`;
      tile.getBoundingClientRect();
      const ease = "cubic-bezier(0.76, 0, 0.24, 1)";
      tile.style.transition = ["left", "top", "width", "height", "border-radius"].map((p) => `${p} ${GROW_MS}ms ${ease}`).join(", ");
      Object.assign(tile.style, { left: "0px", top: "0px", width: "100vw", height: "100vh", borderRadius: "0px" });
    };

    // Skip: jump straight to the finished page (the skip class stays, so words never replay).
    const skip = () => {
      root.classList.add("v2-intro--skip");
      finish();
    };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const removeListeners = () => events.forEach((e) => window.removeEventListener(e, skip));
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }));

    timers.push(
      window.setTimeout(() => {
        root.classList.add("v2-intro--out");
        if (variant === "grow") {
          grow();
          // Once the portrait fills the screen, it dissolves onto the site.
          timers.push(window.setTimeout(() => root.classList.add("v2-intro--gone"), GROW_MS + 100));
        }
      }, t.out),
    );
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
      <div className="v2-greet__half v2-greet__half--top">
        <span className="v2-greet__mask">
          <span className="v2-greet__line">
            <span className="v2-greet__word">Hi, I’m</span>
            <span className="v2-greet__spacer">
              <span className="v2-greet__tile">
                {/* eslint-disable @next/next/no-img-element */}
                <img className="v2-greet__img v2-greet__img--paper" src="/v2/intro/tile-paper.jpg" alt="" />
                <img className="v2-greet__img v2-greet__img--peach" src="/v2/intro/tile-peach.jpg" alt="" />
                {FLIP_FRAMES.map((src, i) => (
                  <img
                    key={src}
                    className="v2-greet__img v2-greet__flip"
                    src={src}
                    alt=""
                    style={{ zIndex: FLIP_FRAMES.length - i, animationDelay: `${1100 + i * 170}ms` }}
                  />
                ))}
                {/* eslint-enable @next/next/no-img-element */}
              </span>
            </span>
            <span className="v2-greet__word">Thomas.</span>
          </span>
        </span>
      </div>
      <div className="v2-greet__half v2-greet__half--bottom" />
    </div>
  );
}
