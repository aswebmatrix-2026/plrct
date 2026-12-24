import sanitizeHtml from "sanitize-html";
export function cleanBlog({ _id, createdAt, updatedAt, ...d }) {
  d.slug = String(d.slug || d.title || "").toLowerCase().trim().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  d.content = sanitizeHtml(d.content || "", {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "h1", "h2", "u", "s", "strike", "nav"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt"], "*": ["id", "class"] },
  });
  return d;
}
