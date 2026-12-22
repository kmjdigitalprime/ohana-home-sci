import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { lands, whatsapp } from "@/lib/data";

export const metadata = pageMetadata(
  "/contact",
  "Contact",
  "Échangez avec OHANA HOME SCI au sujet d’un terrain ou d’une demande de visite.",
);

type SearchValue = string | string[] | undefined;
const firstValue = (value: SearchValue) => (Array.isArray(value) ? value[0] ?? "" : value ?? "");

export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ terrain?: SearchValue; demande?: SearchValue }>;
}) {
  const params = await searchParams;
  const selectedLand = lands.find((land) => land.slug === firstValue(params.terrain));
  const visitRequest = firstValue(params.demande) === "visite";
  const requestDefault = selectedLand
    ? firstValue(params.demande) === "infos"
      ? `Je souhaite connaître la disponibilité, les superficies, le prix total et les documents consultables pour ${selectedLand.name} (${selectedLand.id}).`
      : `Je souhaite obtenir des informations sur ${selectedLand.name} et demander une visite. Merci de me préciser les possibilités.`
    : visitRequest
      ? "Je souhaite demander une visite de terrain. Merci de me préciser les possibilités."
      : undefined;

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">Nous contacter</div>
          <h1>Parlons de votre projet.</h1>
          <p>Une question, une visite ou une recherche à nous confier.</p>
        </div>
      </div>
      <section className="section">
        <div className="container split">
          <div>
            <h2 style={{ fontSize: "clamp(2rem, 5vw, 2.75rem)" }}>Votre demande</h2>
            {selectedLand && <p className="notice">Terrain sélectionné : <b>{selectedLand.name}</b></p>}
            <EnquiryForm key={requestDefault} landSlug={selectedLand?.slug} requestDefault={requestDefault} />
          </div>
          <aside aria-labelledby="contact-direct-title">
            <h2 id="contact-direct-title">Contact direct</h2>
            <p><b>WhatsApp Cameroun</b><br /><a href={whatsapp(selectedLand?.name)}>+237 6 40 23 53 10 <MessageCircle aria-hidden="true" /></a></p>
            <p><b>Appel international</b><br /><a href="tel:+15146773168">+1 (514) 677-3168 <Phone aria-hidden="true" /></a></p>
            <p><b>Horaires</b><br />À confirmer · fuseau Africa/Douala</p>
            <Link className="text-link" href="/terrains">Revenir au catalogue</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
