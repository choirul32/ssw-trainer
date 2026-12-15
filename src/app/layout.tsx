import type { Metadata, Viewport } from "next";
import { Nunito, Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const notoJp = Noto_Sans_JP({ variable: "--font-noto-jp", weight: ["500", "600"], preload: false });

export const metadata: Metadata = {
  title: "SSW Trainer",
  description: "Latihan soal ujian SSW bidang pertanian dan peternakan.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${nunito.variable} ${notoJp.variable} bg-light-background font-body text-light-on-surface antialiased dark:bg-dark-background dark:text-dark-on-surface`}>
        {children}
      </body>
    </html>
  );
}
