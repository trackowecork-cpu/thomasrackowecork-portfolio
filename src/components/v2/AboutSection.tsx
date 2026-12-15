import Image from "next/image";
import { BIO } from "./content";

// About me. Bio verbatim, in white on the Body size (Thomas, 2026-12-16); circular portrait.
export default function AboutSection() {
  return (
    <section id="about" className="v2-about" aria-labelledby="v2-about-label">
      <h2 id="v2-about-label" className="v2-label">
        About me
      </h2>
      <div className="v2-about__body">
        <div className="v2-about__text">
          {BIO.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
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
