import Image from "next/image";
import Header from "./Header";
import SiteFooter from "./SiteFooter";
import { ABOUT_DETAILS, ABOUT_OPENER, BIO, EXPERIENCE } from "./content";

/*
  About page (Thomas, 2026-12-15): the full story moves off the homepage, which keeps a short
  teaser. Opening line at Display size beside the portrait, the rest of the bio below it
  (first paragraph as the white lead, the others in the grey body), then Experience and
  Details, then the "Let's talk" footer that ends every page.
*/

// The bio's first paragraph without its opening sentence, which is the page's large line.
const LEAD = BIO[0].slice(ABOUT_OPENER.length).trim();

export default function AboutPage() {
  return (
    <>
      <Header page="about" />

      <div className="v2-curtain">
        <main className="v2-aboutpage">
          <div className="v2-aboutpage__intro">
            <div className="v2-aboutpage__heading">
              <h1 className="v2-label">About me</h1>
              <p className="v2-aboutpage__opener">{ABOUT_OPENER}</p>
            </div>
            {/* Portrait (Thomas, 2026-11-20): cut out on dusty blue #9FB3C6. */}
            <div className="v2-about__photo v2-aboutpage__photo">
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

          <div className="v2-aboutpage__bio">
            <p className="v2-aboutpage__lead">{LEAD}</p>
            {BIO.slice(1).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <section className="v2-aboutpage__section" aria-labelledby="v2-experience">
            <h2 id="v2-experience" className="v2-label">
              Experience
            </h2>
            <ul className="v2-aboutpage__rows">
              {EXPERIENCE.map((job) => (
                <li key={job.company}>
                  <span className="v2-aboutpage__primary">{job.company}</span>
                  <span className="v2-aboutpage__secondary">{job.role}</span>
                  <span className="v2-aboutpage__secondary v2-aboutpage__years">{job.years}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="v2-aboutpage__section" aria-labelledby="v2-details">
            <h2 id="v2-details" className="v2-label">
              Details
            </h2>
            <dl className="v2-aboutpage__rows">
              {ABOUT_DETAILS.map((item) => (
                <div key={item.label}>
                  <dt className="v2-aboutpage__primary">{item.label}</dt>
                  <dd className="v2-aboutpage__secondary">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>
      </div>

      <SiteFooter />
    </>
  );
}
