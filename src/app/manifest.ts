import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Cinderella's",
    description: "Salone di bellezza a Brescia. Prenota online il tuo appuntamento.",
    lang: "it",
    start_url: "/",
    display: "standalone",
    background_color: "#f4eee6",
    theme_color: "#20271f",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
