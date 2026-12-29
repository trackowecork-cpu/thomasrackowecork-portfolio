"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PauseIcon, PlayIcon } from "./icons";
import { useTheme } from "./theme";

/** One file for both themes, or a version per theme. */
export type ThemedSrc = string | { light: string; dark: string };

type Props = {
  /** Leave out for a still: only the poster shows, with no play button. */
  src?: ThemedSrc;
  poster: ThemedSrc;
  /** 4:3 version of a still for phones, so a wide subject is not cut off at the sides. */
  posterPhone?: string;
  /** Project title, used in the play/pause button label. */
  title: string;
  /** When set, the whole visual is a link to the project's case study page. */
  href?: string;
};

const pick = (value: ThemedSrc, theme: "light" | "dark") =>
  typeof value === "string" ? value : value[theme];

const noop = () => () => {};

// Muted, looping project visual.
// - Only the video for the active theme is loaded; switching theme swaps the source.
// - Plays only while at least half of it is on screen, so off-screen videos don't run.
// - Visitors who ask for reduced motion see the still poster frame; they can still press play.
// - A visible pause/play button is always available (WCAG 2.2.2 Pause, Stop, Hide).
export default function ProjectVideo({ src, poster, posterPhone, title, href }: Props) {
  const theme = useTheme();
  // False during server render and hydration, true after: the theme is only known in the browser.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const videoSrc = src && pick(src, theme);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Set once the visitor presses the button, so scrolling never overrides their choice.
  const userChoice = useRef<"play" | "pause" | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const observer = new IntersectionObserver(
      ([entry]) => {
        const wantsPlay =
          userChoice.current === "play" || (userChoice.current === null && !reducedMotion.matches);
        if (entry.isIntersecting && wantsPlay) {
          video.play().catch(() => setPlaying(false));
        } else {
          video.pause();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(video);

    const onReducedMotionChange = () => {
      if (reducedMotion.matches && userChoice.current !== "play") video.pause();
    };
    reducedMotion.addEventListener("change", onReducedMotionChange);

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", onReducedMotionChange);
    };
  }, [mounted, videoSrc]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userChoice.current = "play";
      video.play().catch(() => setPlaying(false));
    } else {
      userChoice.current = "pause";
      video.pause();
    }
  };

  return (
    <div className="v2-project__visual">
      {/* Posters for both themes; CSS shows the right one before JavaScript runs, so no flash. */}
      {typeof poster === "string" ? (
        <picture>
          {posterPhone && <source media="(max-width: 767px)" srcSet={posterPhone} />}
          <img className="v2-project__poster" src={poster} alt="" />
        </picture>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="v2-project__poster v2-only-light" src={poster.light} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="v2-project__poster v2-only-dark" src={poster.dark} alt="" loading="lazy" />
        </>
      )}
      {mounted && videoSrc && (
        <video
          key={videoSrc}
          ref={videoRef}
          src={videoSrc}
          poster={pick(poster, theme)}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      {href && (
        // The whole visual links to the case study; the pause button sits above it.
        // With a mouse, the site cursor grows into "View project" over it (SiteCursor).
        <a className="v2-visual-open" href={href} data-cursor="view">
          <span className="v2-visually-hidden">View project: {title}</span>
        </a>
      )}
      {src && (
        <button
          type="button"
          className="v2-video-button"
          onClick={toggle}
          aria-label={`${playing ? "Pause" : "Play"} video: ${title}`}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      )}
    </div>
  );
}
