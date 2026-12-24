import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { List, MapPinned } from "lucide-react";
import { TerrainBudgetSimulator } from "@/components/TerrainBudgetSimulator";
import { CatalogFilters } from "@/components/CatalogFilters";
import { LandCard } from "@/components/LandCard";
import { lands } from "@/lib/data";
import { matching, searchMessage } from "@/lib/land-search";
import { whatsappMessage } from "@/lib/contact";
import "./catalog.css";

export const metadata = pageMetadata(
  "/terrains",
  "Terrains au Cameroun",
  "Comparez les accès et les prix indicatifs au m² dans le Centre et le Littoral. Estimez votre budget et préparez une visite.",
);

type SearchValue = string | string[] | undefined;

const firstValue = (value: SearchValue) => (Array.isArray(value) ? value[0] ?? "" : value ?? "");
const positive = (value: SearchValue, limit = Number.MAX_SAFE_INTEGER) => {
  const n = Number(firstValue(value));
  return Number.isSafeInteger(n) && n > 0 && n <= limit ? String(n) : "";
};

export default async function Terrains({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchValue>>;
}) {
  const params = await searchParams;
  const q = firstValue(params.q).trim().slice(0, 100);
  const region = lands.find((land) => land.region === firstValue(params.region))?.region ?? "";
  const view = firstValue(params.view) === "map" ? "map" : "list";
  const filters = { q, region, max: positive(params.max), access: positive(params.access), surface: positive(params.surface, 100000000) };
  const results = matching(lands, filters);

  const mappable = results.filter(
    (land) =>
      land.mapVerified &&
      land.mapPublicationAllowed &&
      (land.mapPrecision === "exact" || land.mapPrecision === "approximate") &&
      land.latitude !== null &&
      land.longitude !== null,
  );

  const viewParams = new URLSearchParams();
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
          {viewParams.size > 1 && (
            <div className="catalog-advice">
              {filters.surface && <span>Souhait de {filters.surface} m² · Superficies à confirmer avec l’agence.</span>}
              {filters.access && <span>À {filters.access} m maximum de la route</span>}
              <a href={whatsappMessage(searchMessage(filters))}>Envoyer mes critères sur WhatsApp</a>
            </div>
          )}
          {results.length > 0 && (
            <TerrainBudgetSimulator key={listHref} lands={results.map(({ name, slug, pricePerSqm }) => ({ name, slug, pricePerSqm }))} />
          )}

          <div className="catalog-toolbar">
            <p aria-live="polite">
              {results.length} résultat{results.length !== 1 ? "s" : ""}
              {viewParams.size > 1 && <Link href="/terrains">Réinitialiser</Link>}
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
