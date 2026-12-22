"use client";

// Justifies long, left-aligned content on every public page. Centered text,
// headings, short labels, menus, forms and tables keep their own alignment.
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const CANDIDATES = "p, li, dd, blockquote, div";
const SKIP = "nav, header, form, table, button, a, [data-no-justify]";
const INLINE_TAGS = new Set(["A", "ABBR", "B", "BR", "CITE", "CODE", "EM", "I", "MARK", "SMALL", "SPAN", "STRONG", "SUB", "SUP", "TIME", "U"]);
const MIN_CHARS = 90; // shorter text fits on a line or two and justifies badly

function justify(root) {
  root.querySelectorAll(CANDIDATES).forEach((el) => {
    if (el.dataset.justified || el.closest(SKIP)) return;
    if (el.textContent.trim().length < MIN_CHARS) return;
    // Only text blocks: a card or wrapper with headings/boxes inside is left alone.
    if ([...el.children].some((child) => !INLINE_TAGS.has(child.tagName))) return;
    const { textAlign, display } = window.getComputedStyle(el);
    if (display.includes("flex") || display.includes("grid")) return;
    if (!["left", "start", "-webkit-auto"].includes(textAlign)) return;
    el.style.textAlign = "justify";
    el.style.hyphens = "auto";
    el.dataset.justified = "true";
  });
}

export default function TextJustify() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return undefined;
    const run = () => justify(document.body);
    let frame = requestAnimationFrame(run);
    // Filters, FAQs and fetched lists add content after the first render.
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(run);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}
