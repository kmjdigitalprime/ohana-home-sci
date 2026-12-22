import type { MetadataRoute } from "next";
import { lands } from "@/lib/data";
import { guides } from "@/lib/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://ohanahomesci.com").replace(/\/$/, "");
  return [
    "",
    "/terrains",
    ...lands.filter((land) => land.editorial === "published").map((land) => `/terrains/${land.slug}`),
    "/realisations",
    "/agence",
    "/agence/le-promoteur",
    "/diaspora",
    "/evenements",
    "/articles",
    ...guides.map(({ slug }) => `/articles/${slug}`),
    "/podcast",
    "/contact",
  ].map((path) => ({ url: base + path }));
}
