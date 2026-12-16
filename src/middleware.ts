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
  const { data } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;
  const dalamApp = path.startsWith("/app") || path.startsWith("/admin");
  const dilindungi = dalamApp || path.startsWith("/ganti-password");
  if (data.user && path === "/") {
    // Siswa yang sudah login langsung ke beranda latihan.
    const out = NextResponse.redirect(new URL("/app", req.url));
    res.cookies.getAll().forEach((c) => out.cookies.set(c));
    return out;
  }
  if (!data.user && dilindungi) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (data.user && dalamApp) {
    // A06.10: sesi harus cocok dengan yang tercatat; dicabut admin / diambil perangkat lain -> keluar.
    const sid = req.cookies.get("ssw_sid")?.value;
    const { data: valid } = sid ? await supabase.rpc("touch_session", { p_session: sid }) : { data: false };
    if (!valid) {
      await supabase.auth.signOut({ scope: "local" });
      // Pesan "sesi berakhir" hanya bila memang pernah punya sesi (ada cookie ssw_sid); sisa login lama tanpa itu keluar diam-diam.
      const out = NextResponse.redirect(new URL(sid ? "/login?pesan=sesi" : "/login", req.url));
      res.cookies.getAll().forEach((c) => out.cookies.set(c));
      out.cookies.delete("ssw_sid");
      return out;
    }
    // A06.02: password awal dari admin wajib diganti sebelum masuk /app.
    const { data: p } = await supabase.from("profiles").select("must_change_password").eq("id", data.user.id).single();
    if (p?.must_change_password) return NextResponse.redirect(new URL("/ganti-password", req.url));
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|offline.html|icons/).*)"] };
