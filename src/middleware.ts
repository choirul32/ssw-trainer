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
  const dilindungi = path.startsWith("/app") || path.startsWith("/ganti-password");
  if (!data.user && dilindungi) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  // A06.02: password awal dari admin wajib diganti sebelum masuk /app.
  if (data.user && path.startsWith("/app")) {
    const { data: p } = await supabase.from("profiles").select("must_change_password").eq("id", data.user.id).single();
    if (p?.must_change_password) return NextResponse.redirect(new URL("/ganti-password", req.url));
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
