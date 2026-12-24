import mongoose from "mongoose";
const s = String;
const Blog = new mongoose.Schema({
  title: { type: s, required: true }, slug: { type: s, required: true, unique: true },
  category: s, excerpt: s, author: s, tags: s, cover: s, content: { type: s, required: true },
  metaTitle: s, metaDescription: s, keywords: s, canonical: s, city: s, region: s, aeo: s,
  faqs: [{ q: s, a: s }], ogTitle: s, ogDescription: s, ogImage: s,
  status: { type: s, enum: ["Draft", "Published"], default: "Draft" },
}, { timestamps: true });
export default mongoose.models.Blog || mongoose.model("Blog", Blog);
