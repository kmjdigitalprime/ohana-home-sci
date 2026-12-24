"use client";

import { MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { blank, matching, searchMessage, type Criteria, type Listing } from "@/lib/land-search";
import { whatsappMessage } from "@/lib/contact";

export function QuickSearch({ listings }: { listings: Listing[] }) {
  const [fields, setFields] = useState(blank);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(blank);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const count = (criteria: Criteria) => {
    if (!Object.values(criteria).some(Boolean)) return "Rechercher un terrain";
    const n = matching(listings, criteria).length;
    return n === 0 ? "Aucun résultat" : "Voir " + n + (n === 1 ? " terrain" : " terrains");
  };
  const control = (name: keyof Criteria, modal: boolean) => ({
    name, value: (modal ? draft : fields)[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = e.target.value;
      (modal ? setDraft : setFields)(previous => ({ ...previous, [name]: value }));
    },
  });
  useEffect(() => {
    if (!open) return;
    const panel = dialog.current;
    const button = trigger.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel?.showModal();
    return () => {
      panel?.close();
      document.body.style.overflow = overflow;
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  const primary = (modal: boolean) => <>
    <label className="qs-location"><span><MapPin size={15} aria-hidden="true" />Lieu ou référence</span>
      <input type="search" {...control("q", modal)} list="ohana-locations" maxLength={100} placeholder={modal ? "Ville, quartier ou référence" : "Où souhaitez-vous acheter ?"} />
    </label>
    <label className="qs-wide"><span>Région</span>
      <select {...control("region", modal)}>
        <option value="">Toutes les régions</option>
        {[...new Set(listings.map(l => l.region))].map(region => <option key={region}>{region}</option>)}
      </select>
    </label>
    <label className="qs-wide"><span>Prix maximal au m²</span>
      <select {...control("max", modal)}>
        <option value="">Tous les prix</option>
        {[5000,10000,15000].map(n => <option key={n} value={n}>{n.toLocaleString("fr-FR")} FCFA</option>)}
      </select>
    </label>
  </>;
  const active = Object.values(fields).some(Boolean);
  return (
    <section className="qs" id="recherche-rapide" aria-label="Recherche rapide" tabIndex={-1}>
      <h2>Quel terrain recherchez-vous ?</h2>
      <datalist id="ohana-locations">{listings.map(land => <option key={land.slug} value={land.name} />)}</datalist>
      <form className="qs-form" action="/terrains" role="search" aria-label="Trouver un terrain">
        {primary(false)}
        <input type="hidden" name="access" value={fields.access} />
        <input type="hidden" name="surface" value={fields.surface} />
        <button className="qs-filter" ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open}
          onClick={() => { setDraft(fields); setOpen(true); }}>
          <SlidersHorizontal size={17} aria-hidden="true" />Filtres
        </button>
        <button className="cin-button" type="submit"><Search size={17} aria-hidden="true" /><span aria-live="polite">{count(fields)}</span></button>
      </form>
      {active && <div className="qs-recap">
        <span>{[fields.region, fields.max && Number(fields.max).toLocaleString("fr-FR") + " FCFA/m² max.", fields.access && "Route à " + fields.access + " m max.", fields.surface && fields.surface + " m² souhaités"].filter(Boolean).join(" · ")}</span>
        <div className="qs-links">
          <a href={whatsappMessage(searchMessage(fields))}>Discuter de ma recherche</a>
          <button type="button" onClick={() => setFields(blank)}>Réinitialiser</button>
        </div>
      </div>}
      {open && <dialog ref={dialog} className="cin-dialog qs-sheet" aria-labelledby="qs-title"
        onKeyDownCapture={event => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              setOpen(false);
            }
          }}
          onCancel={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
        <form action="/terrains">
          <div><h2 id="qs-title">Affiner la recherche</h2>
            <button type="button" aria-label="Fermer les filtres" onClick={() => setOpen(false)}><X /></button>
          </div>
          {primary(true)}
          <label><span>Distance maximale de la route</span>
            <select {...control("access", true)}>
              <option value="">Toutes distances</option>
              {[500,1000,5000,10000].map(n => <option key={n} value={n}>{n.toLocaleString("fr-FR")} m</option>)}
            </select>
          </label>
          <label><span>Superficie souhaitée en m²</span>
            <input type="number" inputMode="numeric" min="1" max="100000000" placeholder="Ex. 500" {...control("surface", true)} />
            <small>Ce souhait est transmis au conseiller si vous le contactez. Il ne limite pas les résultats.</small>
          </label>
          <div className="qs-links">
            <button type="button" onClick={() => setDraft(blank)}>Réinitialiser</button>
            <a href={whatsappMessage(searchMessage(draft))}>Préparer sur WhatsApp</a>
          </div>
          <button type="submit" className="cin-button" aria-live="polite">{Object.values(draft).some(Boolean) ? count(draft) : "Voir les " + listings.length + " terrains"}</button>
        </form>
      </dialog>}
    </section>
  );
}
