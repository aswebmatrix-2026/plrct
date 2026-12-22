"use client";

// Keeps the public website navbar/footer out of the admin panel.
import { usePathname } from "next/navigation";

export default function HideOnAdmin({ children }) {
  return usePathname()?.startsWith("/admin") ? null : children;
}
