import { notFound } from "next/navigation";
import { dbConnect } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import "../blog.css";
export const dynamic = "force-dynamic";

async function getPost(params) {
  const slug = decodeURIComponent((await params).slug);
  await dbConnect();
  return Blog.findOne({ slug, status: "Published" }).lean();
}
export async function generateMetadata({ params }) {
  const p = await getPost(params);
  if (!p) return {};
  const image = p.ogImage || p.cover;
  return {
    title: p.metaTitle || p.title,
    description: p.metaDescription || p.excerpt,
    keywords: p.keywords || p.tags,
    alternates: { canonical: p.canonical || `https://ptlrct.com/blog/${p.slug}` },
    openGraph: { title: p.ogTitle || p.title, description: p.ogDescription || p.excerpt, images: image ? [image] : [], type: "article" },
    other: { ...(p.city && { "geo.placename": p.city }), ...(p.region && { "geo.region": p.region }) },
  };
}
export default async function Post({ params }) {
  const p = await getPost(params);
  if (!p) notFound();
  const graph = [{ "@type": "BlogPosting", headline: p.title, image: p.cover, abstract: p.aeo, author: { "@type": "Person", name: p.author }, datePublished: p.createdAt, dateModified: p.updatedAt }];
  if (p.faqs?.length) graph.push({ "@type": "FAQPage", mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  return (
    <main className="pb">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }} />
      <header className="pb-hero"><h1>{p.title}</h1><p>{[p.category, p.author, p.createdAt.toLocaleDateString("en-IN")].filter(Boolean).join(" · ")}</p></header>
      <article className="pb-wrap">
        {p.cover && <img src={p.cover} alt={p.title} />}
        {p.aeo && <blockquote>{p.aeo}</blockquote>}
        <div dangerouslySetInnerHTML={{ __html: p.content }} />
        {p.faqs?.length > 0 && <><h2>FAQs</h2>{p.faqs.map((f, i) => <details className="pb-card" key={i}><summary>{f.q}</summary><p>{f.a}</p></details>)}</>}
        {p.tags && <p><b>Tags:</b> {p.tags}</p>}
      </article>
    </main>
  );
}
