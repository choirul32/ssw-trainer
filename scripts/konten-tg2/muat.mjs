// Muat supabase/content/tg2-chikusan.json ke database lewat RPC admin_muat_konten (migrasi 0019).
// Pakai: ADMIN_USER=.. ADMIN_PASS=.. node --env-file=.env.local scripts/konten-tg2/muat.mjs
// (username tanpa domain, sama seperti login di app). Ditolak server bila sektor sudah ada.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const { ADMIN_USER, ADMIN_PASS } = process.env;
if (!url || !key || !ADMIN_USER || !ADMIN_PASS) throw new Error("butuh NEXT_PUBLIC_SUPABASE_URL/PUBLISHABLE_KEY, ADMIN_USER, ADMIN_PASS");

const login = await fetch(`${url}/auth/v1/token?grant_type=password`, {
  method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
  body: JSON.stringify({ email: `${ADMIN_USER}@ssw.invalid`, password: ADMIN_PASS }),
}).then((r) => r.json());
if (!login.access_token) throw new Error("login gagal: " + JSON.stringify(login));

const p = JSON.parse(readFileSync(join(here, "../../supabase/content/tg2-chikusan.json"), "utf8"));
const res = await fetch(`${url}/rest/v1/rpc/admin_muat_konten`, {
  method: "POST", headers: { apikey: key, Authorization: `Bearer ${login.access_token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ p }),
});
console.log(res.status, await res.text());
