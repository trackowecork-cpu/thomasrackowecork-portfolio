"use client";

import { type PointerEvent, useEffect, useRef } from "react";

// The "View project" label that follows the mouse in place of the cursor, with a little easing
// (none with reduced motion). Touch and pen are ignored. Shared by the homepage visuals and the
// Previous / Next project links at the end of each panel.
export default function useViewCursor<T extends HTMLElement = HTMLSpanElement>() {
  const cursorRef = useRef<T>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const frame = useRef(0);

  const place = () => {
    const el = cursorRef.current;
    if (el) el.style.translate = `${current.current.x}px ${current.current.y}px`;
  };

  const follow = () => {
    const ease = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.22;
    current.current.x += (target.current.x - current.current.x) * ease;
    current.current.y += (target.current.y - current.current.y) * ease;
    place();
    const settled =
      Math.abs(target.current.x - current.current.x) < 0.1 &&
      Math.abs(target.current.y - current.current.y) < 0.1;
    frame.current = settled ? 0 : requestAnimationFrame(follow);
  };

  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    target.current = { x: event.clientX, y: event.clientY };
    if (!frame.current) frame.current = requestAnimationFrame(follow);
  };

  const show = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    target.current = { x: event.clientX, y: event.clientY };
    current.current = { ...target.current };
    place();
    cursorRef.current?.classList.add("is-visible");
  };

  const hide = () => {
    cursorRef.current?.classList.remove("is-visible");
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return { cursorRef, show, move, hide };
}
