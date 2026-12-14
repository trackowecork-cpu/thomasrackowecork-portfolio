"use client";

import { useEffect } from "react";

// One cursor for the whole site (design lead feedback, 2026-12-13): a small round dot that
// follows the mouse and grows into a "View project" circle over a project visual, then shrinks
// back. Links and buttons get a slightly larger ring, so they still read as clickable. Text
// fields keep the native text cursor.
//
// Only for a mouse on a device that has one (hover + fine pointer): touch and pen never see it,
// and the native cursor comes back the moment a touch or pen is used. With reduced motion the
// dot changes size without animating. High contrast and forced colours keep the system cursor. It is aria-hidden and takes
// no pointer events, so it changes nothing for keyboard or screen reader users.
//
// Mark an area with data-cursor="view" to show "View project" over it.
//
// The dot is a popover, so it sits in the top layer and stays above the project panel and the
// menu, which are modal dialogs; it is re-raised whenever one of them opens.

type State = "default" | "link" | "view" | "text" | "hidden";

const VIEW = '[data-cursor="view"]';
const TEXT = 'input:not([type="button"],[type="submit"],[type="checkbox"],[type="radio"],[type="range"]),textarea,select,[contenteditable="true"]';
const LINK = 'a[href],button,[role="button"],label[for],summary';

export default function SiteCursor() {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    // People who chose high contrast or forced colours keep their own system cursor.
    const ownCursor = window.matchMedia("(forced-colors: active), (prefers-contrast: more)");
    const root = document.documentElement;

    const el = document.createElement("div");
    el.className = "v2-cursor";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="v2-cursor__disc"></span><span class="v2-cursor__label">View project</span>';
    const canPopover = typeof el.showPopover === "function";
    if (canPopover) el.popover = "manual";
    // Preview only: ?cursor=dark tries a dark glass "View project" circle (kept for the visit).
    const variant = new URLSearchParams(window.location.search).get("cursor");
    if (variant) sessionStorage.setItem("v2-cursor", variant);
    if (sessionStorage.getItem("v2-cursor") === "dark") el.classList.add("is-dark");
    document.body.appendChild(el);

    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let frame = 0;
    let active = false;
    let state: State = "hidden";
    let lastTarget: Element | null = null;

    const place = () => {
      el.style.translate = `${current.x}px ${current.y}px`;
    };

    const follow = () => {
      // The dot sits exactly on the real pointer (no trailing), so aiming stays precise.
      current.x = target.x;
      current.y = target.y;
      place();
      frame = 0;
    };

    const setState = (next: State) => {
      if (next === state) return;
      state = next;
      el.dataset.state = next;
      // The native text cursor comes back over text fields.
      root.classList.toggle("v2-cursor-text", next === "text");
    };

    const stateFor = (node: Element | null): State => {
      if (!node) return "default";
      if (node.closest(TEXT)) return "text";
      if (node.closest(VIEW)) return "view";
      if (node.closest(LINK)) return "link";
      return "default";
    };

    // Keep the dot above a modal dialog that opened after it (project panel, menu).
    const raise = () => {
      if (!canPopover) return;
      if (el.matches(":popover-open")) el.hidePopover();
      el.showPopover();
    };

    const activate = () => {
      if (active) return;
      active = true;
      raise();
      root.classList.add("v2-cursor-on");
    };

    const deactivate = () => {
      if (!active) return;
      active = false;
      setState("hidden");
      root.classList.remove("v2-cursor-on", "v2-cursor-text");
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !finePointer.matches || ownCursor.matches) {
        deactivate();
        return;
      }
      const wasActive = active;
      activate();
      target.x = event.clientX;
      target.y = event.clientY;
      if (!wasActive || state === "hidden") {
        // Appear where the mouse is, without sliding in from the last spot.
        current.x = target.x;
        current.y = target.y;
        place();
      } else if (!frame) {
        frame = requestAnimationFrame(follow);
      }
      const node = event.target instanceof Element ? event.target : null;
      if (node !== lastTarget || state === "hidden") {
        lastTarget = node;
        setState(stateFor(node));
      }
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") deactivate();
      else el.classList.add("is-pressed");
    };
    const onUp = () => el.classList.remove("is-pressed");

    // Content can move under a still mouse (scrolling, a panel opening): look again.
    let recheck = 0;
    const onScroll = () => {
      if (!active || recheck) return;
      recheck = requestAnimationFrame(() => {
        recheck = 0;
        lastTarget = document.elementFromPoint(target.x, target.y);
        setState(stateFor(lastTarget));
      });
    };

    const onLeave = (event: MouseEvent) => {
      if (!event.relatedTarget) setState("hidden");
    };

    // A dialog opening or closing: re-raise the dot and re-read what is under it.
    const observer = new MutationObserver(() => {
      if (!active) return;
      raise();
      onScroll();
    });
    observer.observe(document.body, { subtree: true, attributeFilter: ["open"] });

    const onPointerChange = () => {
      if (!finePointer.matches || ownCursor.matches) deactivate();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onUp);
    finePointer.addEventListener("change", onPointerChange);
    ownCursor.addEventListener("change", onPointerChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onUp);
      finePointer.removeEventListener("change", onPointerChange);
      ownCursor.removeEventListener("change", onPointerChange);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(recheck);
      root.classList.remove("v2-cursor-on", "v2-cursor-text");
      el.remove();
    };
  }, []);

  return null;
}
