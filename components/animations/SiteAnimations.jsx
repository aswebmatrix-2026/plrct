"use client";

// Mounted once in app/layout.tsx. Re-runs on every route change so that any
// page (public site) can opt-in to GSAP animations just by adding data-gsap*
// attributes — see lib/gsapClient.js for the full attribute list.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initAnimations } from "@/lib/gsapClient";

export default function SiteAnimations() {
  const pathname = usePathname();

  useEffect(() => {
    // Admin console stays static/fast.
    if (pathname?.startsWith("/admin")) return undefined;
    const main = document.getElementById("main-content");
    if (!main) return undefined;

    // Wait one frame so the new route's DOM is committed.
    let cleanup = () => {};
    const raf = requestAnimationFrame(() => {
      cleanup = initAnimations(main);
    });
    return () => {
      cancelAnimationFrame(raf);
      cleanup();
    };
  }, [pathname]);

  return null;
}
