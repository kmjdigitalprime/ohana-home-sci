import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata(
  "/diaspora",
  "Acheter depuis l’étranger",
  "Préparez un échange à distance avec OHANA HOME SCI sur votre projet au Cameroun et indiquez votre fuseau horaire.",
);

import Link from "next/link";export default function Diaspora(){return <><div className="page-hero"><div className="container"><div className="eyebrow">Acheter depuis l’étranger</div><h1>La distance ne doit pas créer le doute.</h1><p>Préparez votre projet avec des informations structurées et un échange adapté à votre fuseau.</p></div></div><section className="section"><div className="container"><div className="steps"><div><div className="step-num">01</div><h3>Choisir</h3><p>Indiquez votre zone, votre budget et votre calendrier.</p></div><div><div className="step-num">02</div><h3>Comprendre</h3><p>Demandez les informations disponibles sur l’accès et le dossier. Les documents nominatifs restent privés.</p></div><div><div className="step-num">03</div><h3>Échanger</h3><p>Proposez un créneau et votre fuseau. L’agence confirmera le rendez-vous.</p></div></div><div className="notice" style={{marginTop:45}}>Le dispositif de rendez-vous par pays et les horaires officiels restent à confirmer.</div><div className="actions"><Link className="btn" href="/contact">Préparer un échange</Link><Link className="btn outline" href="/agence/le-promoteur">Découvrir le promoteur</Link></div></div></section></>}
