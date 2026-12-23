import type { ReactNode } from "react";
import Link from "next/link";
import { KoneksiLambat } from "@/components/pending";

// Ikon SVG inline (path Material Design Icons, Apache-2.0): tanpa unduhan font, tetap tampil saat sinyal lemah.
const ICON_PATH = {
  arrow_back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  arrow_forward: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
  bar_chart: "M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z",
  cancel: "M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z",
  close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  trophy_target: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm0-14a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 10a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  check_circle: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
  emoji_events: "M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z",
  error: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z",
  flag: "M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z",
  grid: "M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z",
  info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
  timer: "M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61 1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42A8.96 8.96 0 0 0 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z",
  local_fire: "M12 2c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.2 1.5 1 2.5 2 2.5 0-3-1-5.5 1-8z",
  contrast: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18V4a8 8 0 0 1 0 16z",
  lock: "M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z",
  login: "M11 7L9.6 8.4l2.6 2.6H2v2h10.2l-2.6 2.6L11 17l5-5-5-5zm9 12h-8v2h8c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-8v2h8v14z",
  logout: "M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z",
  menu_book: "M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z",
  person: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  play_arrow: "M8 5v14l11-7z",
  today: "M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z",
  zoom_in: "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zm2.5-4h-2v2H9v-2H7V9h2V7h1v2h2v1z",
  volume_up: "M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z",
  upload: "M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z",
  person_add: "M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  group: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
  tune: "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z",
  translate: "M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z",
} as const;
export type IconName = keyof typeof ICON_PATH;

export const Icon = ({ name, className = "" }: { name: IconName; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true" focusable="false" className={`inline-block shrink-0 align-middle ${className}`}>
    <path d={ICON_PATH[name]} />
  </svg>
);

// Tombol utama: lip bawah 4px (design system "Elevation & Depth").
export const btnPrimary =
  "w-full min-h-touch-min px-gutter-lg py-gutter-md rounded-md bg-light-primary dark:bg-dark-primary border-2 border-b-4 border-light-primary-shade dark:border-dark-primary-shade text-light-on-primary dark:text-dark-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm transition duration-150 hover:-translate-y-px hover:brightness-110 active:border-b-2 active:translate-y-[2px] disabled:opacity-60 disabled:hover:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary";

export const btnSecondary =
  "w-full min-h-touch-min px-gutter-lg py-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-2 border-b-4 border-light-outline-variant dark:border-dark-outline-variant border-b-light-outline-shade dark:border-b-dark-outline-shade text-light-on-surface dark:text-dark-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm transition duration-150 hover:-translate-y-px hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low active:border-b-2 active:translate-y-[2px] disabled:opacity-60 disabled:hover:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary";

export const card =
  "bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-2 border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg";

// Kartu yang bisa diketuk (tautan): lip bawah seperti tombol sekunder.
export const cardTap =
  "flex rounded-lg border-2 border-b-4 border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest p-gutter-lg transition duration-150 hover:bg-light-surface-container-low active:translate-y-[2px] active:border-b-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest dark:hover:bg-dark-surface-container-low dark:focus-visible:outline-dark-primary";

export const muted = "text-light-on-surface-variant dark:text-dark-on-surface-variant";

const CHIP = {
  ok: "bg-light-success-container text-light-on-success-container dark:bg-dark-success-container dark:text-dark-on-success-container",
  warn: "bg-light-warning-container text-light-on-warning-container dark:bg-dark-warning-container dark:text-dark-on-warning-container",
  bahaya: "bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container",
  netral: "bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant",
} as const;
export function Chip({ tone = "netral", children }: { tone?: keyof typeof CHIP; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-gutter-xs whitespace-nowrap rounded-full px-gutter-sm py-0.5 font-label text-label-sm tabular-nums ${CHIP[tone]}`}>{children}</span>;
}

// Tautan kembali (target sentuh 44 px).
export function Kembali({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`inline-flex min-h-touch-min items-center gap-gutter-xs self-start font-label text-label-md ${muted} hover:text-light-primary dark:hover:text-dark-primary`}>
      <Icon name="arrow_back" className="text-[20px]" /> {children}
    </Link>
  );
}

export const inputCls =
  "w-full min-h-touch-min px-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-2 border-light-outline dark:border-dark-outline text-body-lg font-body transition-shadow focus:border-light-primary dark:focus:border-dark-primary focus:shadow-[0_0_0_4px_rgba(123,201,111,0.35)] outline-hidden";

// Tag = "div" untuk kerangka loading (bukan landmark).
export function Screen({ children, nav = false, Tag = "main" }: { children: ReactNode; nav?: boolean; Tag?: "main" | "div" }) {
  return (
    <Tag className={`mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg ${nav ? "pb-24" : ""}`}>
      {children}
    </Tag>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="flex items-center gap-gutter-sm rounded-md border-2 border-light-error bg-light-error-container p-gutter-md text-body-md text-light-on-error-container dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container">
      <Icon name="error" className="text-[18px]" />
      {children}
    </p>
  );
}

// Tunas padi: ikon merek. Daun bergoyang pelan; wajah di gundukan tanah.
export function Tunas({ className = "", goyang = true }: { className?: string; goyang?: boolean }) {
  return (
    <svg viewBox="0 0 96 96" width="1em" height="1em" aria-hidden="true" focusable="false" className={className}>
      <path d="M18 90c4-12 16-17 30-17s26 5 30 17z" fill="#8A5A3C" />
      <circle cx="40" cy="82" r="2.6" fill="#2B1A10" />
      <circle cx="56" cy="82" r="2.6" fill="#2B1A10" />
      <path d="M43 86c3 3 7 3 10 0" stroke="#2B1A10" strokeWidth="2" strokeLinecap="round" fill="none" />
      <g className={`tunas-daun ${goyang ? "animate-goyang" : ""}`}>
        <path d="M48 74V46" stroke="#2F7A4A" strokeWidth="6" strokeLinecap="round" />
        <path d="M48 52C28 52 16 40 16 24c18 0 32 8 32 28z" fill="#7BC96F" />
        <path d="M48 44C48 26 60 14 80 14c0 18-12 30-32 30z" fill="#4FA85A" />
      </g>
    </svg>
  );
}

// Latar sawah bertingkat dengan matahari terbit (hanya hiasan).
export function Sawah({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false" className={className}>
      <circle cx="318" cy="52" r="26" fill="#F5B82E" className="animate-terbit" />
      <path d="M0 96c60-18 120-18 200-4s140 6 200-8v76H0z" fill="#C9E7BE" />
      <path d="M0 116c70-16 130-14 210 0s130 4 190-8v52H0z" fill="#9BD28D" />
      <path d="M0 138c80-12 140-10 220 2s120 2 180-6v26H0z" fill="#6DBB66" />
    </svg>
  );
}

// Konfeti perayaan (hanya hiasan): 14 kepingan jatuh sekali, transform/opacity saja.
const KONFETI = ["#F5B82E", "#7BC96F", "#2F7A4A", "#F28B82", "#74C0FC"];
export function Konfeti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-0">
      {Array.from({ length: 14 }, (_, n) => (
        <span
          key={n}
          className="absolute top-0 block h-2.5 w-1.5 animate-konfeti rounded-[1px]"
          style={{
            left: `${6 + n * 6.6}%`,
            background: KONFETI[n % KONFETI.length],
            animationDelay: `${(n % 5) * 70}ms`,
            ["--dx" as string]: `${(n % 2 ? 1 : -1) * (8 + (n % 4) * 7)}px`,
            ["--rot" as string]: `${(n % 2 ? 1 : -1) * (180 + n * 25)}deg`,
          }}
        />
      ))}
    </div>
  );
}

// Pemutar kecil untuk tombol yang sedang memproses (muncul setelah 200 ms, ikut warna teks tombol).
export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span role="presentation" aria-hidden="true" className="tunda inline-flex shrink-0">
      <span className={`spin-aman block size-5 rounded-full border-2 border-current border-t-transparent ${className}`} />
    </span>
  );
}

// Layar tunggu sederhana (admin).
export function Memuat() {
  return (
    <div role="status" aria-live="polite" className="tunda flex min-h-[50dvh] flex-col items-center justify-center gap-gutter-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
      <Spinner className="size-9 border-[3px] text-light-primary dark:text-dark-primary" />
      <span className="font-label text-label-md">Memuat…</span>
      <KoneksiLambat aktif />
    </div>
  );
}

// Kerangka (skeleton): blok abu-abu berdenyut. Seluruh kerangka muncul setelah 200 ms.
const abu = "animate-denyut-pelan rounded-md bg-light-surface-container dark:bg-dark-surface-container";
export function Blok({ className = "" }: { className?: string }) {
  return <div className={`${abu} ${className}`} />;
}
export function Kerangka({ children, nav = false }: { children: ReactNode; nav?: boolean }) {
  return (
    <div role="status" aria-busy="true" aria-label="Memuat" className="tunda">
      <Screen nav={nav} Tag="div">
        {children}
        <KoneksiLambat aktif />
      </Screen>
    </div>
  );
}
export function KerangkaDaftar({ nav = true }: { nav?: boolean }) {
  return (
    <Kerangka nav={nav}>
      <Blok className="h-8 w-2/3" />
      {[0, 1, 2, 3].map((n) => <Blok key={n} className="h-24 w-full" />)}
    </Kerangka>
  );
}
export function KerangkaBeranda() {
  return (
    <Kerangka nav>
      <Blok className="h-8 w-1/2" />
      <Blok className="h-40 w-full" />
      <div className="grid grid-cols-3 gap-gutter-md"><Blok className="h-20" /><Blok className="h-20" /><Blok className="h-20" /></div>
      <Blok className="h-14 w-full" />
      <Blok className="h-14 w-full" />
    </Kerangka>
  );
}
export function KerangkaSoal() {
  return (
    <Kerangka>
      <Blok className="h-10 w-full" />
      <Blok className="h-28 w-full" />
      {[0, 1, 2, 3].map((n) => <Blok key={n} className="h-16 w-full" />)}
    </Kerangka>
  );
}
