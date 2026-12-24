import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Compass, FileCheck2, MessageCircle, Wallet } from "lucide-react";
import { HeroCarousel } from "@/components/HeroCarousel";
import { QuickSearch } from "@/components/QuickSearch";
import { LandCard } from "@/components/LandCard";
import { MotionObserver } from "@/components/MotionObserver";
import { TerrainFilm } from "@/components/TerrainFilm";
import { TerrainBudgetSimulator } from "@/components/TerrainBudgetSimulator";
import { EnquiryForm } from "@/components/EnquiryForm";
import { lands } from "@/lib/data";
import { publicListing } from "@/lib/land-search";
import { whatsappMessage } from "@/lib/contact";
import "./immersive.css";

const steps = [
  { title: "Choisissez votre terrain", icon: Compass, text: "Comparez les localités, les prix au m² et les indications d’accès.", action: "Rechercher un terrain", href: "#recherche-rapide" },
  { title: "Préparez votre budget", icon: Wallet, text: "Calculez une première estimation à partir du prix indicatif et de la surface souhaitée.", action: "Simuler mon budget", href: "#budget" },
  { title: "Découvrez le site", icon: CalendarCheck, text: "Observez les voies et les alentours. Proposez un créneau pour découvrir les lieux.", action: "Planifier une visite", href: "#visite" },
  { title: "Préparez votre acquisition", icon: FileCheck2, text: "Faites le point avec un conseiller sur les pièces disponibles et les démarches à prévoir.", action: "Parler à un conseiller", href: whatsappMessage("Bonjour OHANA HOME SCI, quelles pièces et quelles démarches dois-je prévoir pour préparer mon acquisition ?") },
];

const questions = [
  ["Comment acheter un terrain avec OHANA HOME SCI ?", "Choisissez une référence dans le catalogue, puis demandez les informations à jour à l’agence. Une visite et un échange sur les documents et les frais vous aideront à décider."],
  ["Comment vérifier les documents fonciers ?", "Indiquez la référence du terrain et demandez les pièces disponibles. Faites vérifier leur authenticité et leur correspondance avec la parcelle auprès des services compétents avant de vous engager."],
  ["Comment connaître les conditions d’accès ?", "Chaque fiche reprend les indications communiquées. Demandez à votre conseiller de préciser le point de départ, la distance et l’état de la voie avant votre visite."],
  ["Puis-je payer en plusieurs tranches ?", "Les modalités dépendent du terrain. Demandez à l’agence si un échéancier est proposé et faites-vous préciser les montants et les dates par écrit."],
  ["Puis-je préparer mon achat depuis l’étranger ?", "Oui. Précisez votre fuseau horaire et le terrain souhaité. L’équipe pourra vous présenter les informations disponibles et les étapes qui nécessitent une présence sur place."],
  ["Comment organiser une visite ?", "Utilisez le formulaire ci-dessous pour proposer un créneau. Attendez la réponse de l’agence pour connaître le rendez-vous, le lieu de départ et les éventuelles conditions de visite."],
  ["Comment connaître le coût total de mon acquisition ?", "Le simulateur utilise le prix indicatif au m², hors frais. Demandez un décompte écrit pour la surface retenue, avec le prix de la parcelle et les éventuels frais complémentaires."],
  ["Puis-je obtenir des photos ou des vidéos supplémentaires ?", "Envoyez la référence de la fiche et précisez ce que vous souhaitez voir, par exemple la voie d’accès. L’agence vous indiquera les médias qu’elle peut partager."],
  ["Comment vérifier la disponibilité d’une parcelle ?", "Communiquez le nom du terrain et la superficie souhaitée à un conseiller. Il vérifiera les options du moment avant votre déplacement."],
];

export default function Home() {
  const pk27 = lands.find(land => land.slug === "pk27-village-tonde-nkam" && land.mediaPublicationAllowed);
  const featuredLands = lands.filter((land) => land.featured).slice(0, 3);

  return (
    <div className="cin-home">
      <MotionObserver />
      <HeroCarousel />
      <QuickSearch listings={lands.map(publicListing)} />

      <section
        className="section featured-section"
        aria-labelledby="featured-title"
        data-reveal
      >
        <div className="container">
          <div className="intro">
            <div>
              <div className="eyebrow">Nos terrains</div>
              <h2 id="featured-title">Découvrez votre prochaine destination.</h2>
            </div>
            <p>
              Prix indicatifs. Disponibilité et informations foncières doivent être
              confirmées avec l’agence avant toute décision.
            </p>
          </div>
          <div className="grid">
            {featuredLands.map((land) => (
              <LandCard key={land.id} land={land} />
            ))}
          </div>
          <div className="section-link">
            <Link className="text-link" href="/terrains">
              Voir tous les terrains
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="journey cin-block" aria-labelledby="journey-title">
        <div className="container">
          <div className="eyebrow">Votre parcours</div>
          <h2 id="journey-title">Du premier échange à votre acquisition.</h2>
          <ol>
            {steps.map(({ title, text, href, action, icon: Icon }, index) => (
              <li key={title} data-reveal>
                <div className="journey-marker" aria-hidden="true">0{index + 1}<Icon size={23} /></div>
                <div><h3>{title}</h3><p>{text}</p></div>
                <a href={href} className="cin-link">{action}<ArrowRight size={16} aria-hidden="true" /></a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <TerrainFilm />

      <section className="cin-block cin-budget" id="budget" aria-labelledby="budget-title">
        <div className="container cin-split">
          <div data-reveal>
            <div className="eyebrow">Avant de décider</div>
            <h2 id="budget-title">Votre confiance se construit avant votre maison.</h2>
            <p>Avec un conseiller, vérifiez les informations de la fiche, demandez les documents consultables et organisez une visite sur place.</p>
            <h3>Quel montant prévoir ?</h3>
            <p>Les frais et les conditions de paiement sont à préciser pour chaque parcelle. Demandez un récapitulatif écrit avant tout engagement.</p>
            <a className="cin-link" href={whatsappMessage("Bonjour OHANA HOME SCI, quelles sont les modalités d’acquisition et les pièces que je peux consulter pour mon projet ?")}>Découvrir les modalités d’acquisition <ArrowRight size={16} /></a>
          </div>
          <div>
            <h3>Quel terrain pour votre budget&nbsp;?</h3>
            <TerrainBudgetSimulator expanded lands={lands.map(({ name, slug, pricePerSqm }) => ({ name, slug, pricePerSqm }))} />
          </div>
        </div>
      </section>

      <section className="cin-away cin-block" aria-labelledby="diaspora-title">
        <div className="container cin-split">
          <div className="cin-landscape">
            <Image src="/ohana-terrain-reel-aerien-03.jpg" alt="Voies en terre au milieu de la végétation, vue aérienne illustrative" fill sizes="(max-width: 800px) 100vw, 48vw" />
          </div>
          <div data-reveal>
            <div className="eyebrow">Depuis l’étranger</div>
            <h2 id="diaspora-title">La distance ne devrait pas freiner vos projets.</h2>
            <p>Indiquez votre fuseau horaire et la localité qui vous intéresse. Échangez avec notre équipe au Cameroun sur les photos, vidéos et pièces disponibles, puis préparez votre visite.</p>
            <a className="cin-number" href="tel:+15146773168">+1 (514) 677-3168</a>
            <Link className="cin-button" href="/diaspora">Préparer mon projet à distance <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      {pk27?.photos.length && pk27.droneImages.length ? <section className="cin-block cin-evidence container" aria-labelledby="evidence-title">
        <div>
          <div className="eyebrow">Sur le terrain</div>
          <h2 id="evidence-title">Du chemin d’accès à la vue aérienne.</h2>
          <p>À Village Tondè, dans le Nkam, découvrez les photographies du site PK27 et comparez les vues au sol et en altitude.</p>
          <Link className="cin-link" href="/terrains/pk27-village-tonde-nkam">Voir les photos de PK27 <ArrowRight size={16} /></Link>
          <nav aria-label="En savoir plus sur OHANA HOME">
            <Link href="/realisations">Nos réalisations</Link>
            <Link href="/agence/le-promoteur">Le promoteur</Link>
          </nav>
        </div>
        <div className="cin-diptych" data-reveal>
            <figure><Image src={pk27.photos[0]} alt="Voie d’accès au terrain PK27 à Village Tondè, Nkam" fill sizes="(max-width: 800px) 42vw, 23vw" /></figure>
            <figure><Image src={pk27.droneImages[0]} alt="Vue aérienne du terrain PK27 à Village Tondè, Nkam" fill sizes="(max-width: 800px) 53vw, 31vw" /></figure>
        </div>
      </section> : <div className="container"><Link href="/realisations" className="cin-link">Découvrir nos réalisations</Link></div>}

      <section className="cin-block container cin-faq" aria-labelledby="faq-title">
        <div>
          <div className="eyebrow">Questions fréquentes</div>
          <h2 id="faq-title">Les réponses à vos questions.</h2>
          <Link className="cin-link" href="/articles">Nos guides pratiques <ArrowRight size={16} /></Link>
        </div>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question} name="questions-ohana">
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cin-block cin-visit" id="visite" aria-labelledby="visit-title">
        <Image src="/ohana-terrain-reel-aerien-02.jpg" alt="" fill sizes="100vw" />
        <div className="container cin-split">
          <div>
            <div className="eyebrow">Sur rendez-vous</div>
            <h2 id="visit-title">Votre projet mérite une première visite.</h2>
            <p>Indiquez le terrain et le créneau qui vous conviennent. Notre équipe vous contactera pour confirmer les détails de la visite.</p>
            <Link href="/contact?demande=visite" className="cin-link"><MessageCircle size={18} />Contacter l’agence</Link>
          </div>
          <EnquiryForm choices={lands.map(({ slug, name }) => ({ slug, name }))} />
        </div>
      </section>
    </div>
  );
}
