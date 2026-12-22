import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { List, MapPinned } from "lucide-react";
import { TerrainBudgetSimulator } from "@/components/TerrainBudgetSimulator";
import { CatalogFilters } from "@/components/CatalogFilters";
import { LandCard } from "@/components/LandCard";
import { lands } from "@/lib/data";
import "./catalog.css";

export const metadata = pageMetadata(
  "/terrains",
  "Terrains au Cameroun",
  "Comparez les accès et les prix indicatifs au m² dans le Centre et le Littoral. Estimez votre budget et préparez une visite.",
);

type SearchValue = string | string[] | undefined;

const firstValue = (value: SearchValue) => (Array.isArray(value) ? value[0] ?? "" : value ?? "");
const normalizeSearch = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr-CM").trim();

export default async function Terrains({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchValue>>;
}) {
  const params = await searchParams;
  const q = firstValue(params.q).trim().slice(0, 100);
  const query = normalizeSearch(q);
  const queryTerms = query.split(/\s+/).filter(Boolean);
  const region = lands.find((land) => land.region === firstValue(params.region))?.region ?? "";
  const price = Number(firstValue(params.max));
  const max = Number.isSafeInteger(price) && price > 0 ? price : 0;
  const view = firstValue(params.view) === "map" ? "map" : "list";

  const results = lands.filter((land) => {
    const text = normalizeSearch(
      [land.id, land.slug, land.name, land.zone, land.region, land.department, land.landmark].join(" "),
    );
    return (
      queryTerms.every((term) => text.includes(term)) &&
      (!region || land.region === region) &&
      (!max || (land.pricePerSqm !== null && land.pricePerSqm <= max))
    );
  });

  const mappable = results.filter(
    (land) =>
      land.mapVerified &&
      land.mapPublicationAllowed &&
      (land.mapPrecision === "exact" || land.mapPrecision === "approximate") &&
      land.latitude !== null &&
      land.longitude !== null,
  );

  const viewParams = new URLSearchParams();
  const filters = { q, region, max: max ? String(max) : "" };
  Object.entries(filters).forEach(([key, value]) => {
    if (value) viewParams.set(key, value);
  });
  const listHref = `/terrains${viewParams.size ? `?${viewParams.toString()}` : ""}`;
  viewParams.set("view", "map");
  const mapHref = `/terrains?${viewParams.toString()}`;

  return (
    <>
      <div className="page-hero terrain-catalog-hero">
        <div className="container">
          <div className="eyebrow">Centre et Littoral</div>
          <h1>Terrains au Cameroun</h1>
          <p>Comparez les accès et les prix indicatifs au m². L’agence vous confirmera les surfaces et la disponibilité.</p>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <CatalogFilters key={mapHref + view} values={filters} resultCount={results.length} view={view} />
          {results.length > 0 && (
            <TerrainBudgetSimulator key={listHref} lands={results.map(({ name, slug, pricePerSqm }) => ({ name, slug, pricePerSqm }))} />
          )}

          <div className="catalog-toolbar">
            <p aria-live="polite">
              {results.length} résultat{results.length !== 1 ? "s" : ""}
              {(q || region || max > 0) && <Link href="/terrains">Réinitialiser</Link>}
            </p>
            <div className="view-switch" aria-label="Choisir l’affichage">
              <Link aria-current={view === "list" ? "page" : undefined} className={view === "list" ? "is-active" : undefined} href={listHref}>
                <List aria-hidden="true" />
                Liste
              </Link>
              <Link aria-current={view === "map" ? "page" : undefined} className={view === "map" ? "is-active" : undefined} href={mapHref}>
                <MapPinned aria-hidden="true" />
                Carte
              </Link>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="empty">
              <h2>Aucun terrain ne correspond</h2>
              <p>Élargissez la zone ou le budget au m².</p>
              <Link className="btn" href="/terrains">
                Effacer les filtres
              </Link>
            </div>
          ) : view === "map" ? (
            <section className="catalog-map" aria-labelledby="catalog-map-title">
              <div className="catalog-map__canvas">
                <MapPinned aria-hidden="true" />
                <div>
                  <span className="eyebrow">Vue cartographique</span>
                  <h2 id="catalog-map-title">Localisations publiques</h2>
                  {mappable.length === 0 ? (
                    <p>
                      Les positions exactes ne sont pas publiées. Retrouvez les indications d’accès sur chaque fiche ci-dessous.
                    </p>
                  ) : (
                    <p>{mappable.length} emplacement(s) vérifié(s) dans cette recherche.</p>
                  )}
                </div>
              </div>
              <div className="grid catalog-map__list">
                {results.map((land) => (
                  <LandCard key={land.id} land={land} />
                ))}
              </div>
            </section>
          ) : (
            <div className="grid">
              {results.map((land) => (
                <LandCard key={land.id} land={land} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
