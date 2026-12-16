import { Fragment, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "./Header";
import ProjectVideo from "./ProjectVideo";
import SiteFooter from "./SiteFooter";
import { PROJECTS, type Project } from "./content";
import type { ProjectStill, StillPlace } from "./ProjectItem";

// A case study as its own page, /work/<slug> (Thomas, 2026-12-16; Figma "Case study · single
// column", node 478:2). One column, read top to bottom: the regular site header, the page title at
// Display size, role · company · years, the summary as the lead, then the homepage visual. Then
// Problem / My contribution / Impact as section titles, each visual straight after the paragraph
// it explains, at the full content width. More work and the "Let's talk" footer close the page.

const SECTIONS: { key: StillPlace["section"]; title: string }[] = [
  { key: "problem", title: "Problem" },
  { key: "contribution", title: "My contribution" },
  { key: "impact", title: "Impact" },
];

const posterOf = (poster: Project["poster"]) => (typeof poster === "string" ? poster : poster.dark);

// "More work": the previous project on the left, the next on the right, looping at both ends
// (Thomas, 2026-12-13).
function neighbours(index: number) {
  const count = PROJECTS.length;
  return [PROJECTS[(index - 1 + count) % count], PROJECTS[(index + 1) % count]];
}

const IMAGE_SIZES = "(min-width: 1024px) calc(100vw - 2 * clamp(64px, 10vw - 48px, 128px)), 100vw";

function Figure({ still }: { still: ProjectStill }) {
  return (
    <figure className="v2-case__figure">
      {still.video ? (
        <ProjectVideo src={still.video} poster={still.src} title={still.alt} />
      ) : (
        <Image src={still.src} alt={still.alt} width={1920} height={1080} sizes={IMAGE_SIZES} />
      )}
      {still.also?.map((img) => (
        <Image key={img.src} src={img.src} alt={img.alt} width={1920} height={1080} sizes={IMAGE_SIZES} />
      ))}
      <figcaption>{still.caption}</figcaption>
    </figure>
  );
}

export default function CaseStudy({ slug }: { slug: string }) {
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  const project = PROJECTS[index];
  const { title, meta, role, story, stills = [], video, poster } = project;
  // The intro follows once the title's last word has started to rise.
  const after = { "--words": title.split(" ").length } as CSSProperties;

  return (
    <>
      <Header home="/" />

      <div className="v2-curtain">
        <main className="v2-case">
          <header className="v2-case__intro" style={after}>
            {/* The hero's entrance (Thomas, 2026-12-16): the words rise and come into focus one
                after another; the rest of the intro follows. Screen readers get the title whole. */}
            <h1 className="v2-case__title">
              <span className="v2-visually-hidden">{title}</span>
              <span aria-hidden="true">
                {title.split(" ").map((word, i) => (
                  <Fragment key={i}>
                    <span className="v2-case__word" style={{ "--i": i } as CSSProperties}>
                      {word}
                    </span>{" "}
                  </Fragment>
                ))}
              </span>
            </h1>
            <p className="v2-case__meta">{role ? `${role} · ${meta}` : meta}</p>
            {story && <p className="v2-case__lead">{story.summary}</p>}
          </header>

          {/* The homepage visual opens the page (Thomas, 2026-11-18: continuity). */}
          <div className="v2-case__opening" style={after}>
            <ProjectVideo src={video} poster={poster} title={title} />
          </div>

          {story &&
            SECTIONS.map(({ key, title: sectionTitle }) => (
              <section key={key} className="v2-case__section" aria-labelledby={`v2-case-${key}`}>
                <h2 id={`v2-case-${key}`} className="v2-case__section-title">
                  {sectionTitle}
                </h2>
                {story[key].map((paragraph, i) => {
                  const figures = stills.filter((s) => s.place.section === key && s.place.after === i);
                  return (
                    <div key={i} className="v2-case__block">
                      <p className="v2-case__body">{paragraph}</p>
                      {figures.map((still) => (
                        <Figure key={still.src} still={still} />
                      ))}
                    </div>
                  );
                })}
              </section>
            ))}

          <section className="v2-more v2-case__more" aria-labelledby="v2-case-more">
            <div className="v2-more__head">
              <h2 id="v2-case-more" className="v2-label">
                More work
              </h2>
              <Link className="v2-more__all" href="/#work">
                All work
              </Link>
            </div>
            <ul className="v2-more__list">
              {neighbours(index).map((p) => (
                <li key={p.slug}>
                  <a className="v2-more__card" href={`/work/${p.slug}`}>
                    <span className="v2-more__visual" data-cursor="view">
                      <Image
                        src={posterOf(p.poster)}
                        alt=""
                        width={1280}
                        height={720}
                        sizes="(min-width: 768px) 50vw, 100vw"
                      />
                    </span>
                    <span className="v2-more__title">{p.title}</span>
                    <span className="v2-more__meta">{p.role ? `${p.role} · ${p.meta}` : p.meta}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>

      <SiteFooter />
    </>
  );
}
