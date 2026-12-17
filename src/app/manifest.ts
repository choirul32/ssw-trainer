import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SSW Trainer",
    short_name: "SSW Trainer",
    description: "Latihan soal ujian SSW bidang pertanian dan peternakan.",
    id: "/app",
    start_url: "/app?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F6F7F4",
    theme_color: "#2F7A4A",
    lang: "id",
    categories: ["education"],
    shortcuts: [
      { name: "Progres", short_name: "Progres", url: "/app/progres?source=shortcut", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Paket soal", short_name: "Paket", url: "/app/paket?source=shortcut", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Kartu hafalan", short_name: "Kartu", url: "/app/kartu?source=shortcut", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
    screenshots: [
      { src: "/screenshots/beranda.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Beranda: sesi harian dan target" },
      { src: "/screenshots/paket.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Paket soal" },
      { src: "/screenshots/kartu.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Kartu hafalan kosakata" },
      { src: "/screenshots/progres.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Progres belajar" },
    ],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
