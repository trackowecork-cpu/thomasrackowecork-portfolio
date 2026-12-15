"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { BIO } from "./content";

/*
 * About me, with two trial treatments to give it more life (Thomas, 2026-12-15: "completely
 * static, no personality"). Preview only: ?about=b shows option B, anything else option A.
 *
 * A, "Read along": the text lights up line by line, from grey to white, as it reaches the
 * reading position; the portrait is the intro's rounded tile, unveiled from below as it scrolls
 * in, with a slow drift of the photo inside it. Tied to scroll, so it moves only when you do.
 * B, "Blue field": About sits on the dusty blue of the intro, his cut-out standing at the
 * bottom of the field, dark text; the paragraphs rise one after another the first time it is
 * in view, and he rises gently into the field as you scroll.
 *
 * Bio verbatim. Nothing moves with reduced motion, and the text is always readable (the
 * "unread" grey in A is still 7.4:1).
 */
type Variant = "a" | "b";

export default function AboutSection() {
  const variant = useSyncExternalStore<Variant>(
    () => () => {},
    () => (new URLSearchParams(location.search).get("about") === "b" ? "b" : "a"),
    () => "a",
  );
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // Option B: start the paragraph rise the first time the field is well in view.
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);

  return (
    <section
      ref={ref}
      id="about"
      className={`v2-about v2-about--${variant}${seen ? " is-seen" : ""}`}
      aria-labelledby="v2-about-label"
    >
      <h2 id="v2-about-label" className="v2-label">
        About me
      </h2>
      <div className="v2-about__body">
        <div className="v2-about__text">
          {BIO.map((paragraph, p) => (
            <p key={paragraph} style={{ "--p": p } as React.CSSProperties}>
              {variant === "a"
                ? paragraph.split(" ").map((word, i) => (
                    <span key={i} className="v2-about__w">
                      {word}{" "}
                    </span>
                  ))
                : paragraph}
            </p>
          ))}
        </div>
        {/* Portrait (Thomas, 2026-11-20): retouched photo, cut out and placed on dusty blue #9FB3C6.
            Text comes first in the DOM; on smaller screens CSS shows the photo above it. */}
        <div className="v2-about__photo">
          <Image
            src="/v2/thomas-portrait-4.jpg"
            alt="Portrait of Thomas Rackowe Cork"
            fill
            unoptimized
            loading="eager"
            sizes="(min-width: 1024px) 420px, (min-width: 768px) 240px, 160px"
          />
        </div>
      </div>
    </section>
  );
}
