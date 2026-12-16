import { Fragment, type CSSProperties } from "react";
import AboutSection from "./AboutSection";
import Header from "./Header";
import HeroIntro, { INTRO_SCRIPT } from "./HeroIntro";
import SiteFooter from "./SiteFooter";
import ProjectItem from "./ProjectItem";
import { PROJECTS } from "./content";

// Hero (Thomas, 2026-12-15).
const HERO =
  "I’m a product and service designer who brings systems thinking to complex problems and turns understanding into clear direction.";
const HERO_WORDS = HERO.split(" ");

// The v2 homepage, at "/". Each project links to its case study page, /work/<slug>.
export default function V2Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <HeroIntro />
      <Header />

      {/* Curtain: the page content slides up to reveal the footer pinned underneath. */}
      <div className="v2-curtain">
        <section className="v2-hero" aria-labelledby="v2-headline">
          <h1 id="v2-headline">
            {/* Screen readers get the line whole; the animated copy is word by word. */}
            <span className="v2-visually-hidden">{HERO}</span>
            <span aria-hidden="true">
              {HERO_WORDS.map((word, i) => (
                <Fragment key={i}>
                  <span className="v2-hero__word" style={{ "--i": i } as CSSProperties}>
                    {word}
                  </span>{" "}
                </Fragment>
              ))}
            </span>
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
                <ProjectItem {...project} />
              </li>
            ))}
          </ul>
        </section>

        <div className="v2-info">
          <AboutSection />
        </div>
      </div>

      <SiteFooter />
    </>
  );
}
