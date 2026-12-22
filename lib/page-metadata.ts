import type { Metadata } from "next";

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const share = {
    title: title + " — OHANA HOME SCI",
    description,
    images: [{
      url: "/ohana-logo/open-graph/ohana-home-open-graph-1200x630.png",
      width: 1200,
      height: 630,
      alt: "OHANA HOME SCI — Terrains au Cameroun — Sentez vous chez vous",
    }],
  };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...share, url: path, locale: "fr_CM", siteName: "OHANA HOME SCI", type: "website" },
    twitter: { ...share, card: "summary_large_image" },
  };
}
