// Sapi maskot. Menghadap kiri, titik 0,0 di tanah. tahap 0-7: makin muda makin besar proporsi kepalanya;
// tanduk (5) dan ambing (6) muncul menjelang dewasa. nomor = streak di anting telinga (耳標).
const HITAM = "#2C2A2E";
const PUTIH = "#FFFDF7";
const KAKI = [[-38, "#E6E0D3"], [34, "#E6E0D3"], [-52, PUTIH], [46, PUTIH]] as const;

// Maskot berdiri sendiri (landing, login): anak sapi.
export function MaskotSapi({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-128 -136 216 140" aria-hidden="true" focusable="false" className={className}>
      <Sapi tahap={2} girang />
    </svg>
  );
}

export function Sapi({ tahap, nomor, girang = false, jauh = false }: { tahap: number; nomor?: number; girang?: boolean; jauh?: boolean }) {
  const lebar = String(nomor ?? "").length > 2;
  return (
    <g>
      <path className={jauh ? undefined : "sapi-ekor"} d="M60-72c14 4 16 22 12 38" stroke={HITAM} strokeWidth="5" strokeLinecap="round" fill="none" />
      {KAKI.map(([x, w]) => (
        <g key={x}><path d={`M${x - 8}-36h16v32h-16z`} fill={w} /><path d={`M${x - 8}-8h16v8h-16z`} fill={HITAM} /></g>
      ))}
      {tahap >= 6 && <path d="M14-32c0 14 24 14 26 0z" fill="#F3B3B0" />}
      <rect x="-62" y="-84" width="126" height="58" rx="27" fill={PUTIH} />
      <path d="M-22-84c-6 18 6 32 22 28s24-14 18-28zM64-58c-16-4-28 4-26 16 2 10 12 16 14 15 8-3 13-14 12-31zM-34-26c0-12 12-18 22-12 6 4 8 9 7 12z" fill={HITAM} />
      <g transform={`translate(-62 -84) scale(${(1.42 - tahap * 0.06).toFixed(2)})`}>
        <g className={jauh ? undefined : "sapi-kepala"}>
          {tahap >= 5 && <path d="M-20-20c-6-4-7-11-4-16M8-20c6-4 7-11 4-16" stroke="#D9C49A" strokeWidth="5" strokeLinecap="round" fill="none" />}
          <path d="M-24-12c-10-8-20-5-22 2 6 8 16 8 22 4zM12-12c10-8 20-5 22 2-6 8-16 8-22 4z" fill={HITAM} />
          <rect x="-28" y="-26" width="44" height="50" rx="20" fill={PUTIH} />
          <path d="M-28-6c0-14 8-20 18-20-1 12-6 21-18 22z" fill={HITAM} />
          <rect x="-27" y="4" width="42" height="23" rx="11.5" fill="#F3B3B0" />
          {!jauh && <path d="M-17 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0M1 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0" fill="#7A3540" />}
          {girang ? <path d="M-15 17c3 7 11 7 14 0z" fill="#7A3540" /> : <path d="M-14 17c3 4 9 4 12 0" stroke="#7A3540" strokeWidth="2.4" strokeLinecap="round" fill="none" />}
          <circle cx="-16" cy="-6" r="4.6" fill="#fff" />
          <circle cx="-16" cy="-6" r="3.4" fill="#1C1A1E" />
          <circle cx="5" cy="-6" r="3.4" fill="#1C1A1E" />
          {!!nomor && (
            <g transform="translate(28 -4)">
              <rect x="-9" y="-3" width={lebar ? 22 : 18} height="15" rx="3" fill="#F5B82E" />
              <text x={lebar ? 2 : 0} y="8.5" textAnchor="middle" fontWeight="800" fontSize="11" fill="#4A3200">{nomor}</text>
            </g>
          )}
        </g>
      </g>
    </g>
  );
}
