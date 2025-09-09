import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs";
import { Database } from "@/lib/database.types";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  const supabase = createMiddlewareClient<Database>({ req, res });

  // ✅ Get session once
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // 🔒 If no session → redirect to /login
  if (!session?.user) {
    console.log("🔒 No session, redirecting to login");
    return NextResponse.redirect(new URL("/login", req.url));
  }

  console.log("✅ Logged in as:", session.user.id, session.user.email);

  // ✅ Only check profile role once per page load
  if (req.nextUrl.pathname.startsWith("/admin")) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, email, role")
      .eq("id", session.user.id) // make sure this UUID matches profiles.id
      .single();

    if (error) {
      console.error("❌ Profile fetch error:", error.message);
    } else {
      console.log("👤 Profile row found:", profile);
    }

    if (!profile || profile.role !== "admin") {
      console.log("🚫 Not an admin, redirecting home");
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
