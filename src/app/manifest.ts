import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flystock Catálogos",
    short_name: "Catálogos",
    description: "Administra tus catálogos, productos y pedidos desde el celular.",
    lang: "es",
    start_url: "/inicio",
    scope: "/",
    display: "standalone",
    background_color: "#111827",
    theme_color: "#001634",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Pedidos", url: "/ordenes", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Productos", url: "/productos", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
