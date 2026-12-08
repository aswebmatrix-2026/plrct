// lib/gsapClient.js
// Client-only GSAP helpers. Import ONLY from "use client" components.
//
// Markup API (put these attributes on any element, in any page):
//   data-gsap="fade-up | fade-down | fade-left | fade-right | zoom | fade"
//   data-gsap-delay="0.2"        optional delay (seconds)
//   data-gsap-stagger            on a parent: animates its [data-gsap-item] children one by one
//   data-gsap-parallax="0.15"    on an image wrapper: gentle scroll parallax
//   data-gsap-count="1200"       number counter, animates 0 -> value when visible
//   data-gsap-hero               on a hero: timeline intro for [data-gsap-hero-item] children
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
export function ensureGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return gsap;
}

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const FROM = {
  "fade-up": { y: 36 },
  "fade-down": { y: -36 },
  "fade-left": { x: 48 },
  "fade-right": { x: -48 },
  zoom: { scale: 0.92 },
  fade: {},
};

const DONE = "data-gsap-done";

// Elements inside `root` matching `sel`, plus `root` itself when it matches.
function collect(root, sel) {
  const list = Array.from(root.querySelectorAll(sel));
  if (root.matches && root.matches(sel)) list.unshift(root);
  return list;
}

/**
 * Wires up every data-gsap* element inside `root`.
 * Idempotent: an element is animated only once, even if several components
 * (the layout-level SiteAnimations and a page's own client component) call this.
 * Returns a cleanup function (reverts all tweens + ScrollTriggers it created).
 */
export function initAnimations(root = document) {
  if (typeof window === "undefined" || prefersReducedMotion()) return () => {};
  ensureGsap();

  const claimed = [];
  const claim = (el) => {
    if (el.hasAttribute(DONE)) return false;
    el.setAttribute(DONE, "1");
    claimed.push(el);
    return true;
  };

  const ctx = gsap.context(() => {
    // 1) Single-element reveals (stagger items are handled by their group)
    collect(root, "[data-gsap]").forEach((el) => {
      if (el.hasAttribute("data-gsap-item") || !claim(el)) return;
      const kind = el.getAttribute("data-gsap") || "fade-up";
      const delay = parseFloat(el.getAttribute("data-gsap-delay") || "0");
      gsap.from(el, {
        ...(FROM[kind] || FROM["fade-up"]),
        autoAlpha: 0,
        duration: 0.9,
        delay,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // 2) Staggered groups — only items that haven't been animated yet
    collect(root, "[data-gsap-stagger]").forEach((group) => {
      const items = Array.from(group.querySelectorAll("[data-gsap-item]")).filter(claim);
      if (!items.length) return;
      gsap.from(items, {
        y: 40,
        autoAlpha: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: { trigger: group, start: "top 90%", once: true },
      });
    });

    // 3) Hero intro timeline
    collect(root, "[data-gsap-hero]").forEach((hero) => {
      const items = Array.from(hero.querySelectorAll("[data-gsap-hero-item]")).filter(claim);
      if (!items.length) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(items, { y: 34, autoAlpha: 0, duration: 0.85, stagger: 0.14 });
    });

    // 4) Parallax images
    collect(root, "[data-gsap-parallax]").forEach((el) => {
      if (!claim(el)) return;
      const amount = parseFloat(el.getAttribute("data-gsap-parallax") || "0.15");
      const img = el.querySelector("img") || el;
      gsap.fromTo(
        img,
        { yPercent: -amount * 100 },
        {
          yPercent: amount * 100,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });

    // 5) Counters
    collect(root, "[data-gsap-count]").forEach((el) => {
      const target = parseFloat(el.getAttribute("data-gsap-count"));
      if (Number.isNaN(target) || !claim(el)) return;
      const suffix = el.getAttribute("data-gsap-suffix") || "";
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () => {
          el.textContent = Math.round(obj.v).toLocaleString("en-IN") + suffix;
        },
      });
    });
  }, root instanceof Document ? undefined : root);

  // Layout may shift after images/fonts load.
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh, { once: true });

  return () => {
    window.removeEventListener("load", refresh);
    ctx.revert();
    claimed.forEach((el) => el.removeAttribute(DONE));
  };
}
