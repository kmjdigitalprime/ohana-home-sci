"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { FilmButton } from "./TerrainFilm";

const slides = [
  {
    src: "/ohana-terrain-parcelles-01.webp",
    alt: "Vue aérienne de parcelles desservies par des voies en terre dans un environnement verdoyant",
  },
  {
    src: "/ohana-terrain-reel-aerien-03.jpg",
    alt: "Vue aérienne de voies d’accès traversant un vaste espace tropical",
  },
  {
    src: "/ohana-terrain-reel-acces.jpg",
    alt: "Voie d’accès en terre aménagée au milieu d’une palmeraie",
  },
  {
    src: "/ohana-terrain-parcelles-02.webp",
    alt: "Parcelles vues du ciel avec un réseau de voies d’accès",
  },
  {
    src: "/ohana-terrain-reel-aerien-01.jpg",
    alt: "Panorama aérien d’un territoire vert structuré par des voies en terre",
  },
];

export function HeroCarousel() {
  const [active, select] = useState(0);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [intent, setIntent] = useState<"auto" | "play" | "pause">("auto");
  const video = useRef<HTMLVideoElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [mp4Only, fallback] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player || failed) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean; effectiveType?: string } }).connection;
    let visible = !("IntersectionObserver" in window);
    const update = () => {
      const blocked = motion.matches || connection?.saveData || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
      if (!visible || document.hidden || active !== 0 || intent === "pause" ||
          (intent === "auto" && blocked) || document.querySelector("dialog[open], #mobile-navigation")) {
        player.pause();
        return;
      }
      if (!player.getAttribute("src")) {
        player.src = !mp4Only && player.canPlayType('video/webm; codecs="vp9"') ? "/videos/ohana-hero.webm" : "/videos/ohana-hero.mp4";
      }
      if (player.paused) player.play().catch(() => setPlaying(false));
    };
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); })
      : null;
    if (io) io.observe(player);
    else update();
    const dialogs = new MutationObserver(records => {
      if (records.some(record => record.target instanceof HTMLDialogElement ||
        [...record.removedNodes, ...record.addedNodes].some(node => node instanceof HTMLDialogElement || (node instanceof HTMLElement && node.id === "mobile-navigation")))) update();
    });
    dialogs.observe(document.body, { attributes: true, attributeFilter: ["open"], childList: true, subtree: true });
    connection?.addEventListener?.("change", update);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      io?.disconnect();
      dialogs.disconnect();
      connection?.removeEventListener?.("change", update);
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      player.pause();
    };
  }, [active, intent, failed, mp4Only]);

  const move = (delta: number) => select((active + delta + slides.length) % slides.length);

  return (
    <section className="cin-hero" aria-roledescription="carrousel" aria-label="Découvrir les terrains OHANA HOME SCI"
      onTouchStart={event => { const point = event.touches[0]; start.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null; }}
      onTouchEnd={event => {
        const end = event.changedTouches[0];
        if (start.current && end) {
          const dx = start.current.x - end.clientX;
          if (Math.abs(dx) > Math.max(50, Math.abs(start.current.y - end.clientY))) move(dx > 0 ? 1 : -1);
        }
        start.current = null;
      }}>
      <div className="cin-backdrop" aria-hidden="true">
        <Image src="/images/ohana-hero-poster.webp" alt="" fill preload sizes="100vw" />
        {!failed && <video key={String(mp4Only)} ref={video} muted loop playsInline preload="none" tabIndex={-1}
          onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onError={event => {
            const player = event.currentTarget;
            if (player.src.endsWith(".webm")) {
              fallback(true);
            } else setFailed(true);
          }} />}
        {(active !== 0 || failed) && <Image key={active} src={slides[active].src} alt="" fill sizes="100vw" loading="eager" />}
      </div>
      <div className="cin-content container">
        <div className="cin-copy">
          <div className="cin-kicker">Immobilier foncier au Cameroun</div>
          <h1>Votre avenir commence par <em>un terrain.</em></h1>
          <p>Découvrez nos terrains et préparez votre acquisition avec notre équipe, au Cameroun comme depuis l’étranger.</p>
          <div className="cin-actions">
            <a href="#visite" className="cin-button">Planifier une visite <ArrowRight size={17} /></a>
            <a href="#recherche-rapide" className="cin-ghost">Explorer les terrains <ArrowDown size={16} /></a>
          </div>
        </div>
        <FilmButton variant="hero" />
        <div className="cin-rail">
          <span aria-live="polite">{active === 0 && !failed ? "Missolé PK33 · Littoral" : "Paysage illustratif · " + (active + 1) + " / 5"}</span>
          <div className="cin-controls">
            {!failed && active === 0 && <button type="button" className="cin-pause"
              aria-label={playing ? "Suspendre la vidéo" : "Lire la vidéo de fond"}
              onClick={() => {
                if (playing) { video.current?.pause(); setIntent("pause"); }
                else if (intent === "play") video.current?.play().catch(() => setPlaying(false));
                else setIntent("play");
              }}>{playing ? <Pause /> : <Play />}</button>}
            <button type="button" className="cin-arrow" onClick={() => move(-1)} aria-label="Image précédente"><ArrowLeft /></button>
            <div className="hero-carousel__dots">
              {slides.map((slide, i) => (
                <button key={slide.src} type="button" onClick={() => select(i)}
                  aria-label={i === 0 && !failed ? "Missolé PK33" : slide.alt}
                  aria-current={i === active ? "true" : undefined} className={i === active ? "is-active" : undefined} />
              ))}
            </div>
            <button type="button" className="cin-arrow" onClick={() => move(1)} aria-label="Image suivante"><ArrowRight /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
