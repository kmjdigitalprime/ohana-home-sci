import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { guides } from "@/lib/guides";
import styles from "../reading.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

async function findGuide({ params }: Props) {
  const { slug } = await params;
  return guides.find((item) => item.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const { title, intro, slug } = await findGuide(props);
  return pageMetadata("/articles/" + slug, title, intro);
}

export default async function Article(props: Props) {
  const guide = await findGuide(props);
  return (
    <article className={styles.reading}>
      <Link href="/articles" className="text-link"><ArrowLeft aria-hidden="true" />Tous les guides</Link>
      <div className="eyebrow">{guide.category}</div>
      <h1>{guide.title}</h1>
      <p className={styles.intro}>{guide.intro}</p>
      {guide.sections.map(([title, body]) => (
        <section key={title}><h2>{title}</h2><p>{body}</p></section>
      ))}
      <Link href={guide.href} className="btn">{guide.action}<ArrowRight aria-hidden="true" /></Link>
    </article>
  );
}
