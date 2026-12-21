import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Headphones, MapPin, MessagesSquare, Route } from "lucide-react";
import { guides } from "@/lib/guides";
import styles from "./reading.module.css";

export const metadata = pageMetadata(
  "/articles",
  "Articles et conseils",
  "Des guides pratiques pour comparer des terrains, organiser une visite et contacter OHANA HOME SCI depuis l’étranger.",
);

const icons = [MapPin, Route, MessagesSquare];

export default function Articles() {
  return (
    <section className={styles.page} aria-labelledby="guides-title">
      <div className="container">
        <span className="eyebrow">Les guides OHANA</span>
        <h1 id="guides-title">Avant de choisir votre terrain</h1>
        <p className={styles.intro}>Du premier calcul à la visite, retrouvez les questions à poser à votre conseiller.</p>
        <div className={styles.cards}>
          {guides.map((guide, index) => {
            const Icon = icons[index] ?? MapPin;
            return (
              <article key={guide.slug}>
                <span><Icon aria-hidden="true" />{guide.category}</span>
                <h2>{guide.title}</h2>
                <p>{guide.intro}</p>
                <Link href={`/articles/${guide.slug}`} aria-label={`Lire le guide · ${guide.title}`}>Lire le guide <ArrowUpRight aria-hidden="true" /></Link>
              </article>
            );
          })}
        </div>
        <nav className={styles.more} aria-label="Autres ressources">
          <Link href="/evenements"><CalendarDays aria-hidden="true" />Rencontres et visites</Link>
          <Link href="/podcast"><Headphones aria-hidden="true" />Podcast</Link>
        </nav>
      </div>
    </section>
  );
}
