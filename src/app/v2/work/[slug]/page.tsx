import type { Metadata } from "next";
import { notFound } from "next/navigation";
import V2Home from "@/components/v2/Home";
import { PROJECTS } from "@/components/v2/content";

// A project's own address (Thomas, 2026-12-08): the homepage with that project's panel open,
// so a case study can be shared by link. Served at /work/<slug> through next.config.ts.

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

const posterOf = (poster: (typeof PROJECTS)[number]["poster"]) =>
  typeof poster === "string" ? poster : poster.dark;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return {};
  const title = `${project.title} — Thomas Rackowe Cork`;
  const description = project.story?.summary ?? project.description;
  const url = `/work/${slug}`;
  const image = { url: posterOf(project.poster), width: 1920, height: 1080, alt: project.title };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description, siteName: "Thomas Rackowe Cork", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (!PROJECTS.some((p) => p.slug === slug)) notFound();
  return <V2Home openSlug={slug} />;
}
