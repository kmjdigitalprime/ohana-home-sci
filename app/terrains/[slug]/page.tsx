import { TerrainFilm } from "@/components/TerrainFilm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileSearch, MessageCircle } from "lucide-react";
import { TerrainBudgetSimulator } from "@/components/TerrainBudgetSimulator";
import "./detail.css";
import { EnquiryForm } from "@/components/EnquiryForm";
import { LandCard } from "@/components/LandCard";
import { LandMap } from "@/components/LandMap";
import { LandMediaGallery } from "@/components/LandMediaGallery";
import { LandGallery } from "@/components/LandGallery";
import { EventLink } from "@/components/Site";
import { fcfa, lands, whatsapp } from "@/lib/data";
import { landCover, landGallery, publishedMediaPaths } from "@/lib/land-media";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const land = lands.find((item) => item.slug === slug);
  if (!land) return { title: "Terrain introuvable", robots: { index: false, follow: false } };

  const publicPhoto = [
    ...publishedMediaPaths(land.droneImages, land.mediaPublicationAllowed),
    ...publishedMediaPaths(land.photos, land.mediaPublicationAllowed),
  ][0];
  const pageUrl = `/terrains/${land.slug}`;
  const shareImage = publicPhoto
    ? { url: publicPhoto, alt: `Photo autorisée du terrain ${land.name}` }
    : {
        url: "/ohana-logo/open-graph/ohana-home-open-graph-1200x630.png",
        alt: "OHANA HOME SCI — Terrains au Cameroun",
      };
  const description = land.pricePerSqm === null
    ? `${land.name}, ${land.region} — informations disponibles auprès d’OHANA HOME SCI.`
    : `${land.name}, ${land.region} — prix indicatif ${fcfa(land.pricePerSqm)}.`;

  return {
    title: land.name,
    robots: { index: true, follow: true },
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: `${land.name} — OHANA HOME SCI`,
      description,
      url: pageUrl,
      type: "website",
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${land.name} — OHANA HOME SCI`,
      description,
      images: [shareImage.url],
    },
  };
}

export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const land = lands.find((item) => item.slug === slug);
  if (!land) notFound();
  const showMap = land.mapPublicationAllowed && land.mapVerified &&
    (land.mapPrecision === "exact" || land.mapPrecision === "approximate");
  const referencePrice = land.pricePerSqm;
  const similarLands = lands
    .filter((item) => item.slug !== land.slug && item.region === land.region)
    .sort((a, b) => {
      if (referencePrice === null) return 0;
      if (a.pricePerSqm === null) return b.pricePerSqm === null ? 0 : 1;
      if (b.pricePerSqm === null) return -1;
      return Math.abs(a.pricePerSqm - referencePrice) - Math.abs(b.pricePerSqm - referencePrice);
    })
    .slice(0, 3);
  const publishedPhotos = publishedMediaPaths(land.photos, land.mediaPublicationAllowed);
  const publishedDroneImages = publishedMediaPaths(land.droneImages, land.mediaPublicationAllowed);
  const publishedVideos = publishedMediaPaths(land.videos, land.mediaPublicationAllowed);
  const hasPublishedMedia =
    publishedPhotos.length + publishedDroneImages.length + publishedVideos.length > 0;
  const curatedGallery = land.slug === "pk27-village-tonde-nkam"
    ? landGallery(land.slug, land.name).filter((image) =>
        [...publishedPhotos, ...publishedDroneImages].includes(image.src))
    : [];

  return (
    <>
      <div className="page-hero land-detail-hero">
        <div className="container">
          <Link className="back-link" href="/terrains">
            <ArrowLeft aria-hidden="true" />
            Tous les terrains
          </Link>
          <div className="eyebrow">
            {land.region} · {land.id}
          </div>
          <h1>{land.name}</h1>
          <p>
            {land.zone !== land.name && land.zone + " · "}{land.access}
          </p>
          <div className="land-price">
            {referencePrice === null ? <strong>Prix non communiqué</strong> : (
              <><strong>{fcfa(referencePrice)}</strong> Prix indicatif</>
            )}
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container detail">
          <div>
            {curatedGallery.length > 0 ? <LandGallery images={curatedGallery} landName={land.name} /> : <LandMediaGallery
              key={land.slug}
              name={land.name}
              region={land.region}
              cover={landCover(land.slug)}
              photos={publishedPhotos}
              videos={publishedVideos}
              droneImages={publishedDroneImages}
              mediaPublicationAllowed={hasPublishedMedia}
            />}

            {land.slug === "missole-pk33" && <TerrainFilm detail />}
            {referencePrice !== null && (
              <TerrainBudgetSimulator key={land.slug + "-estimate"} lands={[{ name: land.name, slug: land.slug, pricePerSqm: referencePrice }]} />
            )}
            <h2 className="section-subtitle">Informations communiquées</h2>
            <div className="facts">
              <div className="fact">
                <small>{referencePrice === null ? "Prix au m²" : "Prix indicatif"}</small>
                <br />
                <b>{fcfa(land.pricePerSqm)}</b>
              </div>
              <div className="fact">
                <small>Accès communiqué</small>
                <br />
                <b>{land.access}</b>
              </div>
            </div>
            <div className="notice">
              <b>À confirmer avec l’agence</b>
              <p>Disponibilité, superficie, prix total, plan de lotissement et documents fonciers de la référence {land.id}.</p>
              <a className="text-link" href={`/contact?terrain=${land.slug}&demande=infos`}>Demander ces informations</a>
            </div>

            <LandMap land={{
              name: land.name, region: land.region, zone: land.zone, access: land.access,
              mapPrecision: land.mapPrecision, mapVerified: land.mapVerified,
              mapPublicationAllowed: land.mapPublicationAllowed,
              latitude: showMap ? land.latitude : null,
              longitude: showMap ? land.longitude : null,
              mapUrl: showMap ? land.mapUrl : null,
            }} />

            <section className="land-steps" aria-labelledby="land-steps-title">
              <span className="eyebrow">Comment avancer</span>
              <h2 id="land-steps-title" className="section-subtitle">Un parcours clair avant toute décision.</h2>
              <div className="land-steps__grid">
                <article>
                  <span>01</span>
                  <FileSearch aria-hidden="true" />
                  <h3>Demandez les informations</h3>
                  <p>Recevez les éléments actuellement disponibles pour cette référence.</p>
                </article>
                <article>
                  <span>02</span>
                  <MessageCircle aria-hidden="true" />
                  <h3>Échangez avec l’agence</h3>
                  <p>Posez vos questions et distinguez les données confirmées de celles à vérifier.</p>
                </article>
                <article>
                  <span>03</span>
                  <CheckCircle2 aria-hidden="true" />
                  <h3>Planifiez une visite</h3>
                  <p>Proposez un créneau ; l’agence vous confirme ensuite les modalités.</p>
                </article>
              </div>
            </section>

            <section className="land-faq" aria-labelledby="land-faq-title">
              <span className="eyebrow">Questions fréquentes</span>
              <h2 id="land-faq-title" className="section-subtitle">Préparer votre échange.</h2>
              <details>
                <summary>Le prix affiché est-il définitif&nbsp;?</summary>
                <p>Le prix au m² est indicatif et doit être confirmé directement avec OHANA HOME SCI.</p>
              </details>
              <details>
                <summary>Peut-on organiser une visite depuis l’étranger&nbsp;?</summary>
                <p>Vous pouvez demander un échange à distance et proposer un créneau de visite. L’agence vous confirme ensuite les possibilités.</p>
              </details>
              <details>
                <summary>Où trouver les informations foncières&nbsp;?</summary>
                <p>Les informations publiables et disponibles sont communiquées par l’agence. Les éléments encore non confirmés restent clairement signalés.</p>
              </details>
            </section>

            <h2 className="section-subtitle" id="visite" tabIndex={-1}>
              Demander une visite
            </h2>
            <p>Indiquez vos coordonnées. L’agence confirmera ensuite le créneau.</p>
            <EnquiryForm key={land.slug + "-visit"} landSlug={land.slug} requestDefault={`Je souhaite visiter le terrain ${land.name} (${land.id}). Quels créneaux pouvez-vous me proposer ?`} />
          </div>

          <aside className="detail-aside">
            <span className="status">{land.id} · {land.region}</span>
            <h2>{land.name}</h2>
            <p className="detail-aside__price">
              <small>{referencePrice === null ? "Prix au m²" : "Prix indicatif"}</small>
              <strong>{fcfa(land.pricePerSqm)}</strong>
            </p>
            <EventLink
              className="btn"
              href={whatsapp(land.name)}
              type="whatsapp_click"
              slug={land.slug}
            >
              <MessageCircle aria-hidden="true" />
              Ouvrir WhatsApp
            </EventLink>
            <p>
              <small>Échangez avec un conseiller pour vérifier la disponibilité et les conditions de visite.</small>
            </p>
            <a className="text-link" href="#visite">
              Demander une visite
            </a>
          </aside>
        </div>
      </section>

      {similarLands.length > 0 && (
        <section className="section similar-lands" aria-labelledby="similar-lands-title">
          <div className="container">
            <div className="intro">
              <div>
                <span className="eyebrow">Dans la même région</span>
                <h2 id="similar-lands-title">Terrains similaires</h2>
                <p>{referencePrice === null
                  ? "Découvrez d’autres terrains dans cette région."
                  : "Les prix au m² les plus proches du prix indiqué apparaissent en premier."}</p>
              </div>
              <Link className="text-link" href={`/terrains?region=${encodeURIComponent(land.region)}`}>
                Voir toute la région
              </Link>
            </div>
            <div className="grid">
              {similarLands.map((item) => <LandCard key={item.id} land={item} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
