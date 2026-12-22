"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ArrowLeft, ArrowRight, Expand, Image as ImageIcon, Play, X } from "lucide-react";
import styles from "./LandMediaGallery.module.css";

type MediaItem =
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; alt: string };

type Props = {
  name: string;
  region: string;
  cover: string;
  photos: string[];
  videos: string[];
  droneImages: string[];
  mediaPublicationAllowed: boolean;
};

export function LandMediaGallery({
  name,
  region,
  cover,
  photos,
  videos,
  droneImages,
  mediaPublicationAllowed,
}: Props) {
  const items: MediaItem[] = mediaPublicationAllowed
    ? [
        ...photos.map((src, index) => ({
          kind: "image" as const,
          src,
          alt: `Photo ${index + 1} du terrain ${name}, ${region}`,
        })),
        ...droneImages.map((src, index) => ({
          kind: "image" as const,
          src,
          alt: `Vue aérienne ${index + 1} du terrain ${name}, ${region}`,
        })),
        ...videos.map((src, index) => ({
          kind: "video" as const,
          src,
          alt: `Vidéo ${index + 1} du terrain ${name}, ${region}`,
        })),
      ]
    : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const active = items[activeIndex];
  const expandButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const trigger = expandButton.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const changeBy = (amount: number) => {
    setActiveIndex((current) => (current + amount + items.length) % items.length);
  };

  const handleKeys = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target instanceof HTMLVideoElement) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      changeBy(1);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      changeBy(-1);
      return;
    }
  };

  const swipe = {
    onTouchStart(event: TouchEvent) {
      const touch = event.touches[0];
      touchStart.current = active.kind === "image" && event.touches.length === 1
        ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd(event: TouchEvent) {
      const start = touchStart.current;
      touchStart.current = null;
      const end = event.changedTouches[0];
      if (!start || !end) return;
      const dx = end.clientX - start.x;
      if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.y))) changeBy(dx < 0 ? 1 : -1);
    },
  };

  const renderMedia = (item: MediaItem, fullscreen = false) =>
    item.kind === "video" ? (
      <video
        className={fullscreen ? styles.fullscreenVideo : styles.video}
        src={item.src}
        controls
        playsInline
        preload="metadata"
        aria-label={item.alt}
      />
    ) : (
      <Image
        className={styles.galleryImage}
        src={item.src}
        alt={item.alt}
        fill
        fetchPriority={!fullscreen && activeIndex === 0 ? "high" : "auto"}
        loading="eager"
        sizes={fullscreen ? "100vw" : "(max-width: 800px) 100vw, (max-width: 1248px) 65vw, 783px"}
      />
    );

  if (!active) {
    return (
      <figure className={styles.fallback}>
        <Image
          src={cover}
          alt="Paysage illustratif au Cameroun"
          fill
          fetchPriority="high"
          loading="eager"
          sizes="(max-width: 800px) 100vw, (max-width: 1248px) 65vw, 783px"
        />
        <figcaption><ImageIcon aria-hidden="true" />Illustration · Les photos de ce terrain ne sont pas publiées.</figcaption>
      </figure>
    );
  }

  return (
    <>
      <section className={styles.gallery} aria-label={`Galerie du terrain ${name}`} onKeyDown={handleKeys}>
        <div className={styles.mainFrame}>
          <div className={styles.mediaFrame} {...swipe}>
            {!isOpen && renderMedia(active)}
            <button ref={expandButton} className={styles.expand} type="button" onClick={() => setIsOpen(true)} aria-label="Ouvrir le média en plein écran">
              <Expand aria-hidden="true" />
            </button>
            {items.length > 1 && (
              <>
                <button className={`${styles.navButton} ${styles.previous}`} type="button" onClick={() => changeBy(-1)} aria-label="Média précédent">
                  <ArrowLeft aria-hidden="true" />
                </button>
                <button className={`${styles.navButton} ${styles.next}`} type="button" onClick={() => changeBy(1)} aria-label="Média suivant">
                  <ArrowRight aria-hidden="true" />
                </button>
              </>
            )}
            <span className={styles.counter} aria-live="polite">{activeIndex + 1} / {items.length}</span>
          </div>
          <p className={styles.caption}>{active.alt}</p>
        </div>

        {items.length > 1 && (
          <div className={styles.thumbnails} aria-label="Choisir un média">
            {items.map((item, index) => (
              <button
                key={`${item.kind}-${item.src}`}
                type="button"
                className={index === activeIndex ? styles.thumbnailActive : styles.thumbnail}
                aria-label={`Afficher le média ${index + 1} sur ${items.length}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => setActiveIndex(index)}
              >
                {item.kind === "video" ? <><Play aria-hidden="true" /><span>Vidéo</span></> : <Image src={item.src} alt="" fill sizes="120px" />}
              </button>
            ))}
          </div>
        )}
      </section>

      {isOpen && (
        <dialog className={styles.dialog} aria-label={`Média ${activeIndex + 1} du terrain ${name}`} ref={dialogRef} onCancel={() => setIsOpen(false)} onKeyDown={handleKeys}>
          <button className={styles.close} type="button" onClick={() => setIsOpen(false)} aria-label="Fermer la galerie"><X aria-hidden="true" /></button>
          <div className={styles.dialogMedia} {...swipe}>{renderMedia(active, true)}</div>
          {items.length > 1 && (
            <>
              <button className={`${styles.navButton} ${styles.dialogPrevious}`} type="button" onClick={() => changeBy(-1)} aria-label="Média précédent"><ArrowLeft aria-hidden="true" /></button>
              <button className={`${styles.navButton} ${styles.dialogNext}`} type="button" onClick={() => changeBy(1)} aria-label="Média suivant"><ArrowRight aria-hidden="true" /></button>
            </>
          )}
          <span className={styles.dialogCounter} aria-live="polite">{activeIndex + 1} / {items.length}</span>
        </dialog>
      )}
    </>
  );
}
