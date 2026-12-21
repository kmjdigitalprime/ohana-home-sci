import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, MessageCircle } from "lucide-react";
import { whatsappMessage } from "@/lib/contact";
import { getUpcomingEvents } from "@/lib/public-events";
import styles from "./events.module.css";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata(
  "/evenements",
  "Rencontres et visites",
  "Retrouvez les rendez-vous publics d’OHANA HOME SCI ou contactez l’agence pour préparer une demande de visite.",
);

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Africa/Douala",
});

export default function EventsPage() {
  const upcoming = getUpcomingEvents();

  return (
    <>
      <section className={`page-hero ${styles.hero}`}>
        <div className="container">
          <span className="eyebrow">Rencontres OHANA</span>
          <h1>Rencontres et visites</h1>
          <p>
            Consultez les rencontres publiques ou demandez une visite individuelle.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="events-title">
        <div className={`container ${styles.content}`}>
          <div className={styles.heading}>
            <div>
              <span className="eyebrow">Calendrier public</span>
              <h2 id="events-title">Prochains rendez-vous</h2>
            </div>
            <p>Les horaires sont indiqués à l’heure de Douala.</p>
          </div>

          {upcoming.length ? (
            <div className={styles.list}>
              {upcoming.map((event) => (
                <article className={styles.event} key={event.id}>
                  <span className={styles.icon} aria-hidden="true"><CalendarDays /></span>
                  <div>
                    <time dateTime={event.startsAt}>{dateFormatter.format(new Date(event.startsAt))}</time>
                    <h3>{event.title}</h3>
                    <p>{event.summary}</p>
                    <span className={styles.location}><MapPin aria-hidden="true" />{event.location}</span>
                  </div>
                  {event.registrationHref && (
                    <a className="btn" href={event.registrationHref}>Voir les modalités <ArrowRight aria-hidden="true" /></a>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <span className={styles.emptyIcon} aria-hidden="true"><CalendarDays /></span>
              <div>
                <h3>Le calendrier public est encore vide.</h3>
                <p>
                  Vous pouvez tout de même demander des informations sur un terrain
                  ou proposer un créneau de visite. L’équipe vous répondra pour
                  confirmer les possibilités.
                </p>
                <div className={styles.actions}>
                  <Link className="btn" href="/contact?demande=visite">Préparer une visite</Link>
                  <a className="text-link" href={whatsappMessage("Bonjour OHANA HOME SCI, avez-vous des informations sur les prochaines rencontres publiques ?")}>
                    <MessageCircle aria-hidden="true" /> Contacter l’agence
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
