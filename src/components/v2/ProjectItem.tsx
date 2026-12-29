import ProjectVideo, { type ThemedSrc } from "./ProjectVideo";

/** Where a visual sits on the case study page: right after the paragraph it explains
    (Thomas, 2026-12-16). `after` counts that section's paragraphs from 0. */
export type StillPlace = {
  section: "problem" | "contribution" | "impact";
  after: number;
};

/** A visual on the case study page, after the opening visual. */
export type ProjectStill = {
  src: string;
  alt: string;
  caption: string;
  place: StillPlace;
  /** Kept for the data; every case study visual is shown whole at 16:9 now. */
  wide?: boolean;
  /** A moving visual; `src` is then its poster. */
  video?: string;
  /** Further images stacked under this one, sharing its caption (e.g. a before/after pair). */
  also?: { src: string; alt: string }[];
};

/** A project's case study copy. Each section is one or more paragraphs. */
export type ProjectStory = {
  summary: string;
  problem: string[];
  contribution: string[];
  impact: string[];
};

type Props = {
  /** The case study lives at /work/<slug>. */
  slug: string;
  title: string;
  /** "Company, years" */
  meta: string;
  /** Thomas's role; on the homepage it joins company and years ("Lead designer · Proximus, 2026"). */
  role?: string;
  /** One sentence under the title, homepage only. */
  teaser?: string;
  video: ThemedSrc;
  poster: ThemedSrc;
  /** Cover for the homepage, a still when it has no video; the full reel stays in the case study. */
  cover?: { video?: string; poster: string; posterPhone?: string };
};

// One project on the homepage: the visual (a link to its case study page) and its caption.
// Case studies are their own pages since 2026-12-16 (Thomas); they used to open in a panel.
export default function ProjectItem({ slug, title, meta, role, teaser, video, poster, cover }: Props) {
  return (
    <>
      <ProjectVideo
        src={cover ? cover.video : video}
        poster={cover?.poster ?? poster}
        posterPhone={cover?.posterPhone}
        title={title}
        href={`/work/${slug}`}
      />
      <div className="v2-min__caption">
        <h3>{title}</h3>
        <p className="v2-project__meta">{role ? `${role} · ${meta}` : meta}</p>
        {teaser && <p className="v2-min__teaser">{teaser}</p>}
      </div>
    </>
  );
}
