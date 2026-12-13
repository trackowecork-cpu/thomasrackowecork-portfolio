"use client";

import { useId } from "react";
import { CONTACT_LINKS } from "@/components/interim/palette";

/*
  Footer (Thomas, 2026-11-19, after workbytomorrow.com/about): a "Let's talk" label in the same style as the page's
  other section titles,
  then LinkedIn, GitHub and Email as large plain-word links, on the page background. Back to top sits
  small at the bottom right, opposite the copyright (Thomas, 2026-11-19).
  Replaces the sticky-reveal versions (inverted, gradient and white were all rejected).
  Contact moved here from its own section.
*/

const LINKEDIN = CONTACT_LINKS.find((link) => link.label === "LinkedIn")!;
const EMAIL = CONTACT_LINKS.find((link) => link.label === "Email")!;
// The account that holds this site's repository (Thomas asked for GitHub, 2026-11-19).
const GITHUB_HREF = "https://github.com/trackowecork-cpu";

type Props = {
  /** In a case study panel (2026-12-13): no #contact anchor, its own heading id, and Back to top
      scrolls the panel rather than the homepage behind it. */
  inPanel?: boolean;
  onBackToTop?: () => void;
};

export default function SiteFooter({ inPanel = false, onBackToTop }: Props) {
  const titleId = useId();
  return (
    <>
      {/* Target for the header's Contact link. It sits in normal flow just before the footer:
          a link straight to the sticky footer would not scroll, because a pinned footer always
          counts as "in view". Jumping here scrolls to the end, which reveals the footer. */}
      {!inPanel && <div id="contact" className="v2-footer-anchor" />}
      <footer className="v2-footer" aria-labelledby={titleId}>
        <h2 id={titleId} className="v2-label">
          Let&rsquo;s talk
        </h2>
        <ul className="v2-footer__links">
          <li>
            <a href={LINKEDIN.href} target="_blank" rel="noopener noreferrer">
              LinkedIn
              <span aria-hidden="true" className="v2-footer__arrow">
                ↗
              </span>
              <span className="v2-visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={GITHUB_HREF} target="_blank" rel="noopener noreferrer">
              GitHub
              <span aria-hidden="true" className="v2-footer__arrow">
                ↗
              </span>
              <span className="v2-visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={EMAIL.href}>Send me an email</a>
          </li>
        </ul>
        <div className="v2-footer__bar">
          <p>© 2026 Thomas Rackowe Cork</p>
          {inPanel ? (
            <button type="button" className="v2-footer__top" onClick={onBackToTop}>
              Back to top <span aria-hidden="true">↑</span>
            </button>
          ) : (
            <a href="#top">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          )}
        </div>
      </footer>
    </>
  );
}
