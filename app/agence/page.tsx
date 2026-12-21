import { pageMetadata } from "@/lib/page-metadata";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileCheck2, MapPin, MessageCircle } from "lucide-react";
import styles from "./agency.module.css";
import { lands } from "@/lib/data";

export const metadata = pageMetadata(
  "/agence",
  "L’agence",
  "Découvrez la méthode d’accompagnement d’OHANA HOME SCI pour rechercher et préparer une visite de terrain au Cameroun.",
);

export default function Agence() {
  const regions = [...new Set(lands.map((land) => land.region))];
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">L’agence</div>
          <h1>Un accompagnement clair, à chaque étape.</h1>
          <p>OHANA HOME SCI accompagne les projets de terrains au Cameroun.</p>
        </div>
      </div>

      <section className={`section agency-method ${styles.method}`} aria-labelledby="agency-method-title">
        <div className={`container agency-method__grid ${styles.methodGrid}`}>
          <div className="agency-method__copy">
            <div className="eyebrow">Notre méthode</div>
            <h2 id="agency-method-title">Comprendre avant d’avancer.</h2>
            <p>
              Écouter le projet, présenter les informations confirmées, préparer la
              visite puis accompagner les prochaines vérifications, au Cameroun comme
              à distance.
            </p>
            <Link className="btn" href="/terrains">
              Explorer les terrains
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <figure className="agency-photo">
            <Image
              src="/ohana-agence-douala.jpg"
              alt="Façade de l’agence OHANA HOME SCI à Douala"
              fill
              sizes="(max-width: 800px) 100vw, 56vw"
              priority
            />
          </figure>
        </div>
      </section>

      <section className={`section ${styles.principles}`} aria-labelledby="agency-principles-title">
        <div className="container">
          <div className={styles.principlesIntro}>
            <div>
              <span className="eyebrow">Nos repères</span>
              <h2 id="agency-principles-title">Des informations lisibles pour avancer avec méthode.</h2>
            </div>
            <div className={styles.figures}>
              <p><strong>{lands.length} références</strong> dans {regions.length} régions du Cameroun</p>
              {regions.map((region) => (
                <Link key={region} href={`/terrains?region=${encodeURIComponent(region)}`}>{region} <ArrowRight aria-hidden="true" /></Link>
              ))}
            </div>
          </div>
          <div className={styles.principlesGrid}>
            <article>
              <span aria-hidden="true"><MapPin /></span>
              <h3>Comprendre le lieu</h3>
              <p>La zone et les indications d’accès sont présentées selon les données disponibles.</p>
            </article>
            <article>
              <span aria-hidden="true"><FileCheck2 /></span>
              <h3>Voir ce qui est confirmé</h3>
              <p>Les informations non publiées ou encore à vérifier restent signalées clairement.</p>
            </article>
            <article>
              <span aria-hidden="true"><MessageCircle /></span>
              <h3>Préparer la suite</h3>
              <p>Vous pouvez poser vos questions, échanger avec l’agence et demander une visite.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="agency-next-title">
        <div className={`container ${styles.nextStepInner}`}>
          <div>
            <span className="eyebrow">Votre prochain pas</span>
            <h2 id="agency-next-title">Choisissez une référence et préparez votre échange.</h2>
          </div>
          <div className={styles.nextActions}>
            <Link className="btn" href="/terrains">Voir les terrains <ArrowRight aria-hidden="true" /></Link>
            <Link className="text-link" href="/agence/le-promoteur">Découvrir le promoteur</Link>
            <Link className="text-link" href="/articles">Lire nos guides pratiques</Link>
          </div>
        </div>
      </section>
    </>
  );
}
