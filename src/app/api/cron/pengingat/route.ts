import { createClient } from "@supabase/supabase-js";
import { sendNotification, setVapidDetails } from "web-push"; // v4: hanya named export (tipe v3 tidak memperingatkan)

// Dipanggil pg_cron Supabase tiap jam (migrasi 0029). Kirim pengingat ke siswa yang jamnya cocok dan targetnya belum tercapai.
export async function GET(req: Request) {
  const rahasia = process.env.CRON_SECRET;
  // Tanpa cek kosong, env yang belum diisi membuat "Bearer undefined" lolos.
  if (!rahasia || req.headers.get("authorization") !== `Bearer ${rahasia}`) return new Response("forbidden", { status: 403 });
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key, NEXT_PUBLIC_VAPID_PUBLIC_KEY: pub, VAPID_PRIVATE_KEY: priv } = process.env;
  if (!url || !key || !pub || !priv) return new Response("env belum lengkap", { status: 500 });
  setVapidDetails("mailto:admin@ssw-trainer.vercel.app", pub, priv);
  const db = createClient(url, key, { auth: { persistSession: false } });
  const jam = Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Jakarta" })) % 24;
  const { data, error } = await db.rpc("pengingat_tertunda", { p_jam: jam });
  if (error) return new Response(error.message, { status: 500 });
  let terkirim = 0;
  const mati: string[] = [];
  await Promise.all((data ?? []).map(async (r: { endpoint: string; p256dh: string; auth: string; kartu: number; soal: number; target_kartu: number; target_soal: number }) => {
    const isi = JSON.stringify({
      judul: "Target hari ini belum tercapai",
      isi: `Kartu ${r.kartu}/${r.target_kartu}, soal ${r.soal}/${r.target_soal}. Ayo lanjut belajar!`,
      url: "/app",
    });
    try {
      await sendNotification({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }, isi, { TTL: 3600 });
      terkirim++;
    } catch (e) {
      const kode = (e as { statusCode?: number }).statusCode;
      if (kode === 404 || kode === 410) mati.push(r.endpoint);
    }
  }));
  if (mati.length) await db.from("push_subscriptions").delete().in("endpoint", mati);
  return Response.json({ jam, terkirim, dihapus: mati.length });
}
