import type { CSSProperties, ReactNode } from "react";
import { Sapi } from "@/components/sapi";
import { HARI_KANDANG, HARI_SILO, jumlahKawanan, tahapSapi, type Suasana } from "@/lib/ternak";

const UKURAN = [0.5, 0.56, 0.63, 0.7, 0.78, 0.86, 0.94, 1]; // per tahap umur
const KAWANAN = [[70, 226, 0.3], [148, 220, 0.27], [36, 240, 0.34], [112, 238, 0.33], [196, 232, 0.3]] as const;
const WARNA = {
  pagi: { langit: "#BFE3EE", ufuk: "#F8EBC4", gunung: "#A9CDB4", bukit: "#8DBF8C", kering: "#C3BE78", subur: "#7DBB5E", teks: "text-[#173524]" },
  sore: { langit: "#F6B56A", ufuk: "#FBDDA2", gunung: "#C79A6E", bukit: "#9C9354", kering: "#C3BE78", subur: "#86A84C", teks: "text-[#43200A]" },
  malam: { langit: "#14223C", ufuk: "#35566B", gunung: "#27435A", bukit: "#1F3B40", kering: "#3A4A38", subur: "#2F5A41", teks: "text-[#F2F6F4]" },
} as const;
const BINTANG = [[40, 120], [150, 104], [372, 40], [240, 112], [262, 84], [180, 132], [90, 140]];
const PAGAR = [-6, 58, 122, 186, 250, 314, 378].map((x) => `M${x} 236v34`).join("");
const RUMPUT = [[24, 272], [182, 276], [352, 268], [330, 326], [182, 322], [22, 330], [270, 264]]
  .map(([x, y]) => `M${x} ${y}l-5-10M${x} ${y}v-13M${x} ${y}l5-10`).join("");

const gaya = (v: Record<string, string | number>) => v as CSSProperties;

type Props = {
  streak: number;
  streakLama?: number; // sapi tumbuh dari umur ini
  isi: number;         // 0-1: bak pakan, rumput, dan matahari = kemajuan hari ini
  isiLama?: number;
  suasana: Suasana;
  girang?: boolean;
  className?: string;
  children?: ReactNode; // teks di atas langit
};

// Adegan peternakan (hiasan): beranda, jeda babak, akhir sesi. Isinya selalu disebut juga lewat teks di dekatnya.
export default function Peternakan({ streak, streakLama = streak, isi, isiLama = isi, suasana, girang, className = "", children }: Props) {
  const w = WARNA[suasana];
  const gelap = suasana === "malam";
  const tahap = tahapSapi(streak);
  const lama = tahapSapi(streakLama);
  const tinggi = (a: number) => `${a * (suasana === "sore" ? -10 : -30)}px`;
  const tumpukan = (a: number) => `${(1 - a) ** 2 * 46}px`;
  return (
    <section className={`relative shrink-0 overflow-hidden ${w.teks} ${className}`}>
      <svg viewBox="0 0 390 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="ternak-langit" x2="0" y2="1"><stop stopColor={w.langit} /><stop offset="1" stopColor={w.ufuk} /></linearGradient>
          <clipPath id="ternak-bak"><path d="M52 200h124v98H52z" /></clipPath>
        </defs>
        <rect y="-200" width="390" height="410" fill={w.langit} />
        <rect width="390" height="210" fill="url(#ternak-langit)" />
        {gelap && <g fill="#F2F6F4">{BINTANG.map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" />)}</g>}
        <g className="ternak-geser" style={gaya({ "--dari": tinggi(isiLama), "--ke": tinggi(isi) })}>
          <circle cx="298" cy="122" r="44" fill={gelap ? "#F2F6F4" : "#F5B82E"} opacity={(0.1 + isi * 0.2).toFixed(2)} />
          <circle cx="298" cy="122" r="26" fill={gelap ? "#F4EFD8" : "#F5B82E"} />
        </g>
        <path d="M0 170l58-42 40 26 62-54 74 60 48-30 108 48v40H0z" fill={w.gunung} />
        <path d="M0 188c70-26 130-20 200-6s130 2 190-12v44H0z" fill={w.bukit} />
        {streak >= HARI_KANDANG && <Kandang gelap={gelap} />}
        {streak >= HARI_SILO && <Silo gelap={gelap} />}
        <path d="M0 200c100-10 290-10 390 0v140H0z" fill={w.kering} />
        <path className="ternak-subur" style={gaya({ "--dari": 0.25 + isiLama * 0.75, "--ke": 0.25 + isi * 0.75 })} d="M0 200c100-10 290-10 390 0v140H0z" fill={w.subur} />
        {KAWANAN.slice(0, jumlahKawanan(streak)).map(([x, y, z], n) => (
          <g key={n} transform={`translate(${x} ${y}) scale(${n % 2 ? -z : z} ${z})`}><Sapi tahap={7} jauh /></g>
        ))}
        <path d={`${PAGAR}M-6 246h402M-6 260h402`} stroke={gelap ? "#6B5B49" : "#A87B52"} strokeWidth="5" strokeLinecap="round" />
        <path d={RUMPUT} stroke={gelap ? "#4C7A56" : "#5E9A48"} strokeWidth="3" strokeLinecap="round" />
        <g transform={`translate(254 312) scale(${(UKURAN[tahap] * 1.08).toFixed(3)})`}>
          <ellipse cy="1" rx="74" ry="7" fill="#1C2420" opacity=".16" />
          <g className="ternak-tumbuh" style={gaya({ "--dari": (UKURAN[lama <= tahap ? lama : 0] / UKURAN[tahap]).toFixed(2) })}>
            <Sapi tahap={tahap} nomor={streak} girang={girang} />
          </g>
        </g>
        <g clipPath="url(#ternak-bak)">
          <g className="ternak-geser" style={gaya({ "--dari": tumpukan(isiLama), "--ke": tumpukan(isi) })}>
            <path d="M54 296c4-22 14-26 24-30 8-10 20-12 32-9 14-5 26 0 32 9 12 4 18 12 22 30z" fill="#D9B24A" />
            <path d="M76 276l12-8M96 268l14 5M122 266l12 7M142 278l-12-5M104 282l14-5" stroke="#A97F22" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
        <path d="M50 288h118l-9 30H59z" fill={gelap ? "#6B4A32" : "#9A6A45"} />
        <path d="M46 284h126v10H46z" fill={gelap ? "#835D42" : "#B98457"} />
        <path d="M55 304h108" stroke={gelap ? "#523724" : "#7A5236"} strokeWidth="2.5" />
      </svg>
      {children}
    </section>
  );
}

function Kandang({ gelap }: { gelap: boolean }) {
  const dinding = gelap ? "#7A352C" : "#B5493B";
  return (
    <g transform="translate(226 138)">
      <path d="M0 62V26L10 8 34 0l24 8 10 18v36z" fill={dinding} />
      <path d="M-4 28L8 6 34-4l26 10 12 22" stroke={gelap ? "#C9C4B8" : "#FFFDF7"} strokeWidth="5" strokeLinejoin="round" fill="none" />
      <path d="M22 62V36h24v26z" fill={gelap ? "#F5C64A" : "#6B2A22"} />
      <path d="M22 36l24 26M46 36L22 62" stroke={gelap ? dinding : "#FFFDF7"} strokeWidth="2.5" />
    </g>
  );
}

function Silo({ gelap }: { gelap: boolean }) {
  const garis = gelap ? "#5E727C" : "#8FA6B2";
  return (
    <g transform="translate(306 112)">
      <path d="M0 88V16c0-20 30-20 30 0v72z" fill={gelap ? "#8FA0A8" : "#DDE3E6"} />
      <path d="M0 16c0-20 30-20 30 0z" fill={garis} />
      <path d="M0 38h30M0 60h30" stroke={garis} strokeWidth="3" />
    </g>
  );
}
