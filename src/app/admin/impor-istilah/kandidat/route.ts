import { createClient } from "@/lib/supabase/server";

// L4: CSV kandidat istilah = kanji+furigana unik dari soal (arti & kategori dikosongkan untuk diisi di Sheets).
const RUBY = /([\u3005\u3006\u30f6\u4e00-\u9fff\uf900-\ufaff]+)\[([^\]\[]+)\]/g;
const q = (s: string) => `"${s.replace(/"/g, '""')}"`;

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "admin") return new Response("Forbidden", { status: 403 });

  const { data } = await supabase.from("questions").select("teks_ja, opsi").limit(5000);
  const unik = new Map<string, string>();
  for (const r of data ?? []) {
    const teks = [r.teks_ja, ...(Array.isArray(r.opsi) ? r.opsi : [])].map(String).join("\n");
    for (const m of teks.matchAll(RUBY)) unik.set(`${m[1]}|${m[2]}`, m[1]);
  }
  const baris = ["kanji,furigana,arti,kategori"];
  for (const k of [...unik.keys()].sort()) {
    const [kanji, furi] = k.split("|");
    baris.push(`${q(kanji)},${q(furi)},,`);
  }
  return new Response("\uFEFF" + baris.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="kandidat-istilah.csv"',
    },
  });
}
