import type { Land } from "./data";

export type Listing = Pick<Land, "slug" | "id" | "name" | "region" | "zone" | "department" | "landmark" | "roadDistanceM" | "pricePerSqm">;
export type Criteria = Record<"q" | "region" | "max" | "access" | "surface", string>;
export const blank: Criteria = { q: "", region: "", max: "", access: "", surface: "" };

export function publicListing({ slug, id, name, region, zone, department, landmark, roadDistanceM, pricePerSqm }: Land): Listing {
  return { slug, id, name, region, zone, department, landmark, roadDistanceM, pricePerSqm };
}

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function matching<T extends Listing>(listings: T[], filters: Criteria): T[] {
  const terms = normalize(filters.q).split(/\s+/).filter(Boolean);
  return listings.filter(item => {
    const haystack = normalize([item.id, item.slug, item.name, item.zone, item.region, item.department, item.landmark].join(" "));
    return terms.every(term => haystack.includes(term))
      && (!filters.region || item.region === filters.region)
      && (!filters.max || (item.pricePerSqm !== null && item.pricePerSqm <= Number(filters.max)))
      && (!filters.access || (item.roadDistanceM !== null && item.roadDistanceM <= Number(filters.access)));
  });
}

export function searchMessage(filters: Criteria) {
  const zone = [filters.q.trim(), filters.region].filter(Boolean).join(", ");
  const criteria = [
    zone && "Secteur souhaité — " + zone,
    filters.max && "Prix maximum — " + Number(filters.max).toLocaleString("fr-FR") + " FCFA/m²",
    filters.access && "Distance maximale de la route — " + filters.access + " m",
    filters.surface && "Superficie souhaitée — " + filters.surface + " m²",
  ].filter(Boolean);
  return ["Bonjour OHANA HOME SCI, je recherche un terrain.", ...criteria, "Quelles possibilités pouvez-vous me proposer ?"].join("\n");
}
