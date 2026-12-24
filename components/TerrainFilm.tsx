"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play, X } from "lucide-react";
import { whatsappMessage } from "@/lib/contact";
import "./terrain-film.css";

const message = whatsappMessage("Bonjour OHANA HOME SCI, je viens de découvrir votre vidéo de Missolé PK33. Je souhaite obtenir les informations actualisées et organiser une visite.");

export function FilmButton({ variant }: { variant: "hero" | "poster" }) {
  const [open, setOpen] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!open) return;
    const player = film.current;
    const panel = dialog.current;
    const button = trigger.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel?.showModal();
    player?.play().catch(() => { /* The native controls remain available. */ });
    return () => {
      player?.pause();
      panel?.close();
      document.body.style.overflow = overflow;
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <button ref={trigger} type="button" className={"film-trigger film-" + variant}
        aria-label={variant === "poster" ? "Lire le film de Missolé PK33" : "Découvrir OHANA HOME en vidéo, Missolé PK33"} aria-haspopup="dialog"
        onClick={() => { setUnavailable(false); setOpen(true); }}>
        {variant === "poster" && <Image src="/images/ohana-video-thumbnail.webp" alt="" fill sizes="(max-width: 800px) 94vw, 55vw" />}
        <span className="film-play"><Play size={21} fill="currentColor" aria-hidden="true" /></span>
        <span className="film-caption">{variant === "poster" ? "Lire le film · 14,5 s" : "Découvrir OHANA HOME en vidéo"}</span>
      </button>
      {open && <dialog className="film-modal" ref={dialog} aria-label="Missolé PK33 en vidéo"
        onCancel={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
        <div className="film-window">
          <div className="film-head">
            <strong>Missolé PK33 · Littoral</strong>
            <button type="button" aria-label="Fermer la vidéo" onClick={() => setOpen(false)}><X /></button>
          </div>
          <video ref={film} playsInline controls preload="none" width="768" height="432"
            onError={() => setUnavailable(true)}
            poster="/images/ohana-video-thumbnail.webp" src="/videos/ohana-missole-pk33.mp4">
            <track kind="captions" label="Français" srcLang="fr" src="/videos/ohana-missole-pk33-fr.vtt" default />
          </video>
          {unavailable && <p role="alert">Vidéo indisponible. Vous pouvez demander les images à l’agence.</p>}
          <a className="film-wa" href={message}>Poser une question sur Missolé PK33 <ArrowUpRight size={18} /></a>
        </div>
      </dialog>}
    </>
  );
}

export function TerrainFilm({ detail = false }: { detail?: boolean }) {
  return (
    <section className={detail ? "film-intro film-on-site" : "film-intro container"} aria-labelledby="film-heading">
      <FilmButton variant="poster" />
      <div>
        <div className="eyebrow">Immersion sur le terrain</div>
        <h2 id="film-heading">Découvrez Missolé PK33 comme si vous y étiez.</h2>
        <p>Suivez le tracé des voies à travers la végétation. Ces vues aériennes présentent le secteur, sans indiquer les limites d’une parcelle.</p>
        <div className="film-links">
          {!detail && <Link href="/terrains/missole-pk33">Découvrir Missolé PK33 <ArrowUpRight size={16} /></Link>}
          <a href={message}>Demander une visite sur WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
