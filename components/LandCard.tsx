import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle, Route } from "lucide-react";
import { type Land, fcfa, whatsapp } from "@/lib/data";
import { landCover, landGallery, publishedMediaPaths } from "@/lib/land-media";

export function LandCard({ land }: { land: Land }) {
  const href = `/terrains/${land.slug}`;
  const approved = publishedMediaPaths([...land.droneImages, ...land.photos], land.mediaPublicationAllowed);
  const cover = landGallery(land.slug, land.name).find((image) => approved.includes(image.src));
  const availabilityLabel = {
    available: "Disponible",
    reserved: "Réservé",
    sold: "Vendu",
    unconfirmed: "À confirmer",
  }[land.availability];

  return (
    <article className="card land-card">
      <Link
        className="land-card__visual"
        href={href}
        aria-label={`Découvrir le terrain ${land.name}${cover ? "" : " (illustration)"}`}
      >
        <Image
          className="land-card__image"
          src={cover?.src ?? landCover(land.slug)}
          alt={cover?.alt ?? "Paysage illustratif au Cameroun"}
          fill
          sizes="(max-width: 560px) 88vw, (max-width: 800px) 46vw, 33vw"
        />
        <span className="land-card__shade" aria-hidden="true" />
        {!cover && <span className="land-card__illustration">Illustration</span>}
        <span className="land-card__region">
          <MapPin aria-hidden="true" />
          {land.region}
        </span>
        <span className="land-card__availability">{availabilityLabel}</span>
      </Link>

      <div className="card-body">
        <span className="land-card__reference">{land.id}</span>
        <h3>
          <Link href={href}>{land.name}</Link>
        </h3>
        <p className="meta">
          <Route aria-hidden="true" />
          <span>
            {land.zone}
            <small>{land.access}</small>
          </span>
        </p>
        <p className="price">
          <small>{land.pricePerSqm === null ? "Prix au m²" : "Prix indicatif"}</small>
          <strong>{fcfa(land.pricePerSqm)}</strong>
        </p>
        <div className="land-card__actions">
          <Link className="land-card__link" href={href}>
            Voir le terrain
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <a
            className="land-card__whatsapp"
            href={whatsapp(land.name)}
            aria-label={`Demander les informations du terrain ${land.name} sur WhatsApp`}
          >
            <MessageCircle aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
