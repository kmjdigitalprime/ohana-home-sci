import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { ArrowRight, Headphones } from "lucide-react";
import styles from "../articles/reading.module.css";

export const metadata = pageMetadata(
  "/podcast",
  "Podcast",
  "Consultez les ressources audio d’OHANA HOME SCI et retrouvez les guides écrits sur la recherche de terrains au Cameroun.",
);

export default function Podcast() {
  return (
    <div className={styles.page}>
      <div className="container">
        <span className="eyebrow">Ressources audio</span>
        <h1>Le podcast OHANA</h1>
        <section className={styles.audio}>
          <Headphones aria-hidden="true" />
          <div>
            <h2>Aucun épisode publié pour le moment</h2>
            <p>Pour préparer votre projet dès aujourd’hui, retrouvez nos guides sur la comparaison des prix, les visites et les échanges à distance.</p>
            <Link href="/articles">Lire les guides <ArrowRight aria-hidden="true" /></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
