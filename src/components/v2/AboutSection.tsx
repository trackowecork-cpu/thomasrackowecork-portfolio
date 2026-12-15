import Image from "next/image";
import { BIO } from "./content";

/*
 * About me (Thomas, 2026-12-15: it felt static, with no personality). Bio in white, the first
 * paragraph as the Lead, the rest Body; portrait as a rounded tile. Each word is its own span so CSS scroll timelines can
 * raise the text line by line as it comes into view (words on one line share a position, so a
 * line moves as one). Bio verbatim. See "About" near the end of v2.css.
 */
export default function AboutSection() {
  return (
    <section id="about" className="v2-about" aria-labelledby="v2-about-label">
      <h2 id="v2-about-label" className="v2-label">
        About me
      </h2>
      <div className="v2-about__body">
        <div className="v2-about__text">
          {BIO.map((paragraph, p) => (
            <p key={paragraph} className={p === 0 ? "v2-about__lead" : undefined}>
              {paragraph.split(" ").map((word, i, words) => (
                <span key={i} className="v2-about__w">
                  {i < words.length - 1 ? `${word} ` : word}
                </span>
              ))}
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
            sizes="(min-width: 1024px) 380px, (min-width: 768px) 240px, 160px"
          />
        </div>
      </div>
    </section>
  );
}
