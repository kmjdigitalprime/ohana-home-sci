"use client";

import type { Criteria } from "@/lib/land-search";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

type CatalogFiltersProps = {
  values: Criteria;
  view: "list" | "map";
  resultCount: number;
};

function FilterFields({ values, mobile = false }: { values: CatalogFiltersProps["values"]; mobile?: boolean }) {
  const suffix = mobile ? "mobile" : "desktop";
  return (
    <>
      <div className="filter-field filter-field--wide">
        <label htmlFor={`catalog-q-${suffix}`}>Lieu ou référence</label>
        <input id={`catalog-q-${suffix}`} name="q" type="search" maxLength={100} defaultValue={values.q} placeholder="Ex. Yaoundé, OH-005…" />
      </div>
      <div className="filter-field">
        <label htmlFor={`catalog-region-${suffix}`}>Région</label>
        <select id={`catalog-region-${suffix}`} name="region" defaultValue={values.region}>
          <option value="">Toutes les régions</option><option>Littoral</option><option>Centre</option>
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor={`catalog-max-${suffix}`}>Prix maximal au m²</label>
        <select id={`catalog-max-${suffix}`} name="max" defaultValue={values.max}>
          {values.max && !["5000", "10000", "15000"].includes(values.max) && <option value={values.max}>Jusqu’à {values.max} FCFA/m²</option>}
          <option value="">Tous les prix</option><option value="5000">Jusqu’à 5 000 FCFA/m²</option><option value="10000">Jusqu’à 10 000 FCFA/m²</option><option value="15000">Jusqu’à 15 000 FCFA/m²</option>
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor={`catalog-access-${suffix}`}>Distance de la route</label>
        <select id={`catalog-access-${suffix}`} name="access" defaultValue={values.access}>
          <option value="">Toutes distances</option>
          {[500, 1000, 5000, 10000, Number(values.access)].filter((n,i,a) => n && a.indexOf(n) === i).map(n =>
            <option key={n} value={n}>Jusqu’à {n} m</option>)}
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor={`catalog-surface-${suffix}`}>Surface souhaitée (m²)</label>
        <input type="number" min="1" max="100000000" name="surface" id={`catalog-surface-${suffix}`} inputMode="numeric" defaultValue={values.surface} placeholder="Souhait, sans filtrage" aria-describedby={"surface-help-" + suffix} />
        <small id={"surface-help-" + suffix}>Pour l’agence, sans limiter les résultats.</small>
      </div>
    </>
  );
}

export function CatalogFilters({ values, resultCount, view }: CatalogFiltersProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(values.q);
  const mapField = view === "map" && <input type="hidden" name="view" value="map" />;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    const trigger = triggerRef.current;
    document.body.classList.add("filter-sheet-open");
    const desktop = window.matchMedia("(min-width: 801px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    panel.showModal();
    return () => {
      document.body.classList.remove("filter-sheet-open");
      desktop.removeEventListener("change", close);
      panel.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <form className="filters filters--desktop">
        {mapField}
        <FilterFields values={values} />
        <button className="btn" type="submit">Filtrer</button>
      </form>
      <div className="mobile-catalog-search">
        <form className="mobile-catalog-search__bar" role="search">
          {mapField}
          {values.region && <input type="hidden" name="region" value={values.region} />}
          {values.access && <input type="hidden" name="access" value={values.access} />}
          {values.surface && <input type="hidden" name="surface" value={values.surface} />}
          {values.max && <input type="hidden" name="max" value={values.max} />}
          <input name="q" type="search" maxLength={100} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Lieu ou référence" aria-label="Lieu ou référence" />
          <button type="submit" aria-label="Lancer la recherche"><Search aria-hidden="true" /></button>
        </form>
        <div className="mobile-catalog-search__chips" aria-label="Filtres rapides">
          {["", "Littoral", "Centre"].map((region) => {
            const params = new URLSearchParams();
            if (query.trim()) params.set("q", query.trim());
            if (region) params.set("region", region);
            if (values.max) params.set("max", values.max);
            if (values.access) params.set("access", values.access);
            if (values.surface) params.set("surface", values.surface);
            if (view === "map") params.set("view", view);
            const active = region === values.region;
            return <Link key={region} prefetch={false} aria-current={active ? "page" : undefined}
              className={active ? "is-active" : undefined} href={params.size ? "/terrains?" + params : "/terrains"}>{region || "Tous"}</Link>;
          })}
          <button ref={triggerRef} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><SlidersHorizontal aria-hidden="true" />Filtres</button>
        </div>
      </div>
      {values.max && <div className="mobile-filter-price">Jusqu’à {Number(values.max).toLocaleString("fr-FR")} FCFA/m²</div>}
      {open && (
        <dialog
          className="filter-sheet"
          ref={panelRef}
          aria-labelledby="filter-sheet-title"
          onKeyDownCapture={event => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              setOpen(false);
            }
          }}
          onCancel={() => setOpen(false)}
          onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
        >
          <div className="filter-sheet__panel">
            <div className="filter-sheet__header">
              <div><span>{resultCount} résultat{resultCount !== 1 ? "s" : ""}</span><h2 id="filter-sheet-title">Affiner la recherche</h2></div>
              <button className="icon-btn" type="button" aria-label="Fermer les filtres" onClick={() => setOpen(false)}><X aria-hidden="true" /></button>
            </div>
            <form className="filter-sheet__form">
              {mapField}
              <FilterFields values={{ ...values, q: query }} mobile />
              <div className="filter-sheet__actions">
                <Link href="/terrains" onClick={() => setOpen(false)}>Réinitialiser</Link>
                <button className="btn" type="submit">Afficher les résultats</button>
              </div>
            </form>
          </div>
        </dialog>
      )}
    </>
  );
}
