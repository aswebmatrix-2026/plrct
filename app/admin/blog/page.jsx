"use client";
import { useEffect, useRef, useState } from "react";
import "../content.css";

const empty = { title: "", slug: "", category: "", excerpt: "", author: "", tags: "", cover: "", content: "", metaTitle: "", metaDescription: "", keywords: "", canonical: "", city: "", region: "", aeo: "", faqs: [], ogTitle: "", ogDescription: "", ogImage: "", status: "Draft" };
const tabs = ["Content", "SEO", "GEO/AEO", "FAQs", "Open Graph"];
const slugify = (t) => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function parseFaqs(text) {
  const clean = (t) => t.replace(/^\s*(Q\s*[:.)]|\d+\s*[.)])\s*/i, "").trim();
  const marked = /^\s*(Q\s*[:.)]|\d+\s*[.)])/im.test(text);
  const blocks = text.trim().split(marked ? /\n(?=\s*(?:Q\s*[:.)]|\d+\s*[.)]))/i : /\n\s*\n/);
  return blocks.map((b) => {
    const [q, ...a] = b.trim().split(/\n|(?=\bA\s*:)/);
    return { q: clean(q), a: a.join(" ").replace(/^\s*A\s*:\s*/i, "").trim() };
  }).filter((x) => x.q && x.a);
}

export default function BlogAdmin() {
  const [list, setList] = useState([]);
  const [f, setF] = useState(null);
  const [tab, setTab] = useState("Content");
  const [msg, setMsg] = useState("");
  const [paste, setPaste] = useState("");
  const [plain, setPlain] = useState(false);
  const ed = useRef(null);
  const load = () => fetch("/api/blog").then((r) => r.json()).then((d) => Array.isArray(d) ? setList(d) : setMsg(d.error));
  useEffect(() => { load(); }, []);
  useEffect(() => { if (ed.current && ed.current.innerHTML !== f.content) ed.current.innerHTML = f.content; }, [tab, f?._id, !!f]);

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const sync = () => set("content", ed.current.innerHTML);
  const cmd = (c, v) => { ed.current.focus(); document.execCommand(c, false, v); sync(); };
  const insert = (h) => cmd("insertHTML", h);

  async function upload(file, key) {
    if (!file) return;
    setMsg("Uploading...");
    const body = new FormData();
    body.append("file", file);
    const d = await (await fetch("/api/blog/upload", { method: "POST", body })).json();
    if (d.url) set(key, d.url);
    setMsg(d.error || "Image uploaded");
  }
  function toc() {
    ed.current.querySelector("nav.toc")?.remove();
    const items = [...ed.current.querySelectorAll("h1,h2,h3")].map((h, i) => {
      h.id = `h-${i}-${slugify(h.textContent)}`;
      return `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`;
    });
    if (items.length) ed.current.insertAdjacentHTML("afterbegin", `<nav class="toc"><strong>Table of Contents</strong><ul>${items.join("")}</ul></nav>`);
    else setMsg("Add H1/H2/H3 headings first");
    sync();
  }
  async function save(status) {
    if (!f.title || !f.content.replace(/<[^>]+>/g, "").trim()) return setMsg("Title and content are required");
    const r = await fetch(f._id ? `/api/blog/${f._id}` : "/api/blog", { method: f._id ? "PUT" : "POST", body: JSON.stringify({ ...f, status }) });
    const d = await r.json();
    if (!r.ok) return setMsg(d.error);
    setF({ ...empty, ...d }); setMsg(status === "Published" ? "Published" : "Draft saved"); load();
  }
  async function remove(id) {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/blog/${id}`, { method: "DELETE" }); load();
  }

  const input = (k, label, max, area) => {
    const Tag = area ? "textarea" : "input";
    return <label>{label}<Tag rows={3} value={f[k] || ""} onChange={(e) => set(k, e.target.value)} />{max && <small>{(f[k] || "").length}/{max} chars</small>}</label>;
  };
  const image = (k, label) => (
    <div>
      <label>{label}</label>
      <div className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files[0], k); }}>
        <input type="file" accept="image/*" onChange={(e) => upload(e.target.files[0], k)} />
        <p>☁️ Click or drag & drop · 1200×630px recommended</p>
        {f[k] && <img src={f[k]} alt="" width="240" />}
      </div>
    </div>
  );

  if (!f) return (
    <div className="cm">
      <h1>Blog Posts</h1>
      <button onClick={() => { setF(empty); setTab("Content"); setMsg(""); }}>+ New Post</button> {msg}
      {list.map((p) => (
        <div className="row" key={p._id}>
          <span><b>{p.title}</b> · {p.status}</span>
          <span><button onClick={() => { setF({ ...empty, ...p }); setTab("Content"); setMsg(""); }}>Edit</button><button className="red" onClick={() => remove(p._id)}>Delete</button></span>
        </div>
      ))}
    </div>
  );

  const words = f.content.replace(/<[^>]+>|&nbsp;/g, " ").split(/\s+/).filter(Boolean).length;
  const ask = (label, fn) => { const sel = getSelection(); const range = sel.rangeCount && sel.getRangeAt(0); const v = prompt(label); if (v) { sel.removeAllRanges(); if (range) sel.addRange(range); fn(v); } };
  const tools = [
    ["B", () => cmd("bold")], ["I", () => cmd("italic")], ["U", () => cmd("underline")], ["S", () => cmd("strikeThrough")],
    ...[1, 2, 3].map((n) => [`H${n}`, () => cmd("formatBlock", `h${n}`)]), ["P", () => cmd("formatBlock", "p")],
    ["UL", () => cmd("insertUnorderedList")], ["OL", () => cmd("insertOrderedList")],
    ["</>", () => cmd("formatBlock", "pre")], ["🔗", () => ask("Link URL", (u) => cmd("createLink", u))],
    ["🖼", () => ask("Image URL", (u) => cmd("insertImage", u))], ["—", () => cmd("insertHorizontalRule")],
    ["▦ Table", () => insert("<table><tbody><tr><th>Heading</th><th>Heading</th></tr><tr><td>Text</td><td>Text</td></tr></tbody></table><p><br></p>")],
    ["❝", () => cmd("formatBlock", "blockquote")], ["Tx", () => cmd("removeFormat")],
    [plain ? "📋 Plain: ON" : "📋 Plain", () => setPlain(!plain)], ["📑 TOC", toc], ["↩", () => cmd("undo")], ["↪", () => cmd("redo")],
  ];

  return (
    <div className="cm">
      <h1>{f._id ? "Edit Post" : "New Post"}</h1>
      <button onClick={() => setF(null)}>← All posts</button>
      <label>Post Title *<input value={f.title} onChange={(e) => setF((p) => ({ ...p, title: e.target.value, slug: p.slug === slugify(p.title) ? slugify(e.target.value) : p.slug }))} /></label>
      {input("slug", "Slug (URL)")}<small>URL: /blog/{f.slug || "your-slug"}</small>
      {input("category", "Category")}{input("excerpt", "Excerpt / Short Description", 0, true)}{input("author", "Author")}{input("tags", "Tags (comma separated)")}
      {image("cover", "Cover Image")}
      <p>{tabs.map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}</p>

      {tab === "Content" && <>
        <label>Blog Content *</label>
        {tools.map(([l, fn]) => <button key={l} onMouseDown={(e) => e.preventDefault()} onClick={fn}>{l}</button>)}
        <div className="ed" ref={ed} contentEditable suppressContentEditableWarning onInput={sync}
          onPaste={(e) => { if (plain) { e.preventDefault(); cmd("insertText", e.clipboardData.getData("text/plain")); } }} />
        <p>Word count: ~{words} words</p>
        <small>💡 Add H1/H2/H3 headings, then press 📑 TOC for a linked Table of Contents.</small>
      </>}
      {tab === "SEO" && <>
        {input("metaTitle", "Meta Title (ideal 50–60)", 60)}{input("metaDescription", "Meta Description (ideal 140–160)", 160, true)}
        {input("keywords", "Meta Keywords (comma separated)")}{input("canonical", "Canonical URL (optional)")}
        <div className="pv"><small>https://ptlrct.com/blog/{f.slug}</small><h3>{f.metaTitle || f.title || "Your Post Title"}</h3><p>{f.metaDescription || f.excerpt || "Your meta description will appear here."}</p></div>
      </>}
      {tab === "GEO/AEO" && <>
        <p><b>GEO</b> targets a city/region. <b>AEO</b> gives AI assistants a direct answer.</p>
        {input("city", "Target City")}{input("region", "Target Region / State")}{input("aeo", "AEO Direct Answer Summary (2–4 sentences)", 0, true)}
      </>}
      {tab === "FAQs" && <>
        <label>Paste FAQs (Q:/A:, numbered, or blank-line separated)<textarea rows={6} value={paste} onChange={(e) => setPaste(e.target.value)} /></label>
        <button onClick={() => { const found = parseFaqs(paste); set("faqs", [...f.faqs, ...found]); setMsg(`${found.length} FAQs added`); if (found.length) setPaste(""); }}>⚡ Parse & Add FAQs</button>
        <button onClick={() => set("faqs", [...f.faqs, { q: "", a: "" }])}>+ Add FAQ</button>
        {!f.faqs.length && <p>No FAQs added yet.</p>}
        {f.faqs.map((x, i) => (
          <div className="pv" key={i}>
            {["q", "a"].map((k) => <label key={k}>{k === "q" ? "Question" : "Answer"}<input value={x[k]} onChange={(e) => set("faqs", f.faqs.map((y, j) => j === i ? { ...y, [k]: e.target.value } : y))} /></label>)}
            <button className="red" onClick={() => set("faqs", f.faqs.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
      </>}
      {tab === "Open Graph" && <>
        <p>How the post looks when shared on WhatsApp, Facebook, LinkedIn and Twitter.</p>
        {input("ogTitle", "OG Title")}{input("ogDescription", "OG Description", 0, true)}{image("ogImage", "OG Image")}
        <div className="pv">{(f.ogImage || f.cover) && <img src={f.ogImage || f.cover} alt="" width="320" />}<small> https://ptlrct.com</small><h3>{f.ogTitle || f.title || "Your Post Title"}</h3><p>{f.ogDescription || f.excerpt || "Your post description..."}</p></div>
      </>}

      <p><button onClick={() => save("Draft")}>Save Draft</button><button className="red" onClick={() => save("Published")}>Publish</button> {msg}</p>
    </div>
  );
}
