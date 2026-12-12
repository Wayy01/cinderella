import type { MetadataRoute } from "next";
import { SITE_PAGES, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_PAGES.map((path) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    changeFrequency: path === "/privacy" ? "yearly" : "monthly",
    priority: path === "/" ? 1 : path === "/prenota" || path === "/servizi" ? 0.9 : 0.7,
  }));
}
