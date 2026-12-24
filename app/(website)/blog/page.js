import Link from "next/link";
import { dbConnect } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import "./blog.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Blog | Pt. L.R. College of Technology" };

export default async function BlogList() {
  await dbConnect();
  const posts = await Blog.find({ status: "Published" }).sort({ createdAt: -1 }).lean();
  return (
    <main className="pb">
      <header className="pb-hero"><h1>College Blog</h1><p>News, guidance and campus stories</p></header>
      <div className="pb-wrap">
        {!posts.length && <p>No posts published yet.</p>}
        {posts.map((p) => (
          <article className="pb-card" key={p.slug}>
            {p.cover && <img src={p.cover} alt={p.title} />}
            <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
            <p>{p.excerpt}</p>
            <small>{[p.category, p.author].filter(Boolean).join(" · ")}</small>
          </article>
        ))}
      </div>
    </main>
  );
}
