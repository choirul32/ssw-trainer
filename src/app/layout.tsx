import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { SwRegister } from "./sw-register";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: { default: "SSW Trainer", template: "%s · SSW Trainer" },
  description: "Latihan soal ujian SSW bidang pertanian dan peternakan.",
  appleWebApp: { capable: true, title: "SSW Trainer", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2F7A4A" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1512" },
  ],
};

// Pasang tema sebelum render pertama (hindari kedip): pilihan tersimpan, kalau belum ada ikut perangkat.
const THEME_INIT = `try{var t=localStorage.getItem("ssw-theme");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")}catch(e){}try{if(localStorage.getItem("ssw-furigana")==="off")document.documentElement.classList.add("no-furigana")}catch(e){}`;

// Variabel font harus di <html>: token --font-body dll. (globals.css) dihitung di :root.
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={nunito.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body className="bg-light-background font-body text-light-on-surface antialiased dark:bg-dark-background dark:text-dark-on-surface">
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
