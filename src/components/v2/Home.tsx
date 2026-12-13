import Image from "next/image";
import Header from "./Header";
import SiteFooter from "./SiteFooter";
import ProjectItem from "./ProjectItem";
import { BIO, PROJECTS } from "./content";

// The v2 homepage. Rendered at "/" and, with a project's panel already open, at /work/<slug>.
type Props = {
  /** Slug of the project whose panel is open on arrival (its own address, /work/<slug>). */
  openSlug?: string;
};

export default function V2Home({ openSlug }: Props) {
  return (
    <>
      <Header />

      {/* Curtain: the page content slides up to reveal the footer pinned underneath. */}
      <div className="v2-curtain">
        <section className="v2-hero" aria-labelledby="v2-headline">
          <h1 id="v2-headline">
            <span className="v2-hero__lead">Product and service designer,</span>{" "}
            <span className="v2-hero__muted">connecting people, business, and technology.</span>
          </h1>
        </section>

        <section id="work" className="v2-work" aria-labelledby="v2-work-label">
          {/* No visible label: the page makes the section obvious (design review, 2026-12-13).
              The heading stays for screen readers and heading navigation. */}
          <h2 id="v2-work-label" className="v2-visually-hidden">
            Featured work
          </h2>
          {/* Minimal homepage: visual + title + company/year. Descriptions move to each case study page. */}
          <ul className="v2-projects v2-projects--min">
            {PROJECTS.map((project) => (
              <li
                key={project.title}
                className="v2-project v2-project--min"
              >
                <ProjectItem {...project} initiallyOpen={project.slug === openSlug} />
              </li>
            ))}
          </ul>
        </section>

        <div className="v2-info">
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
        </div>
      </div>

      <SiteFooter />
    </>
  );
}
