import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Menyegarkan token sesi dan mengarahkan yang belum login ke /login (A06.04).
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    },
  );
  // getClaims memverifikasi JWT secara lokal (kunci ES256, JWKS di-cache) tanpa memanggil server Auth (audit 7).
  const { data } = await supabase.auth.getClaims();
  const login = !!data?.claims?.sub;
  const path = req.nextUrl.pathname;
  const dalamApp = path.startsWith("/app") || path.startsWith("/admin");
  const dilindungi = dalamApp || path.startsWith("/ganti-password");
  if (login && path === "/") {
    // Siswa yang sudah login langsung ke beranda latihan.
    const out = NextResponse.redirect(new URL("/app", req.url));
    res.cookies.getAll().forEach((c) => out.cookies.set(c));
    return out;
  }
  if (!login && dilindungi) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (login && dalamApp) {
    // A06.10: sesi harus cocok dengan yang tercatat; dicabut admin / diambil perangkat lain -> keluar.
    const sid = req.cookies.get("ssw_sid")?.value;
    // A06.02: password awal dari admin wajib diganti. Satu RPC untuk keduanya (audit 7).
    const { data: status } = sid ? await supabase.rpc("cek_sesi", { p_session: sid }) : { data: "mati" };
    if (status !== "ok" && status !== "ganti_password") {
      await supabase.auth.signOut({ scope: "local" });
      // Pesan "sesi berakhir" hanya bila memang pernah punya sesi (ada cookie ssw_sid); sisa login lama tanpa itu keluar diam-diam.
      const out = NextResponse.redirect(new URL(sid ? "/login?pesan=sesi" : "/login", req.url));
      res.cookies.getAll().forEach((c) => out.cookies.set(c));
      out.cookies.delete("ssw_sid");
      return out;
    }
    if (status === "ganti_password") {
      const out = NextResponse.redirect(new URL("/ganti-password", req.url));
      res.cookies.getAll().forEach((c) => out.cookies.set(c));
      return out;
    }
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|offline.html|.well-known/|icons/|screenshots/).*)"] };
