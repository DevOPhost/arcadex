import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "./env";
import type { Database } from "./types";

const protectedRoutes = [
  "/dashboard",
  "/perfil",
  "/configuracoes",
];

function isProtectedPath(pathname: string) {
  return protectedRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

async function userIsAdmin(supabase: ReturnType<typeof createServerClient<Database>>) {
  const [{ data: isAdmin }, { data: isOwner }] = await Promise.all([
    supabase.rpc("has_role", { role_name: "admin" }),
    supabase.rpc("has_role", { role_name: "owner" }),
  ]);

  return Boolean(isAdmin || isOwner);
}

async function getAccessContext(supabase: ReturnType<typeof createServerClient<Database>>) {
  const { data, error } = await supabase.rpc("get_current_access_context");
  if (!error && Array.isArray(data) && data[0]) {
    return data[0] as { status: string | null; is_admin: boolean | null };
  }

  return null;
}

export async function updateSession(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.next({ request });
  }

  const { pathname } = request.nextUrl;

  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(
    getSupabaseUrl()!,
    getSupabaseAnonKey()!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user && isProtectedPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (!user && pathname.startsWith("/admin")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const accessContext = user && (isProtectedPath(pathname) || pathname.startsWith("/admin"))
    ? await getAccessContext(supabase)
    : null;

  if (user && (isProtectedPath(pathname) || pathname.startsWith("/admin"))) {
    if (accessContext?.status === "blocked") {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("blocked", "true");
      return NextResponse.redirect(url);
    }
  }

  if (user && pathname.startsWith("/admin")) {
    const allowed = accessContext ? Boolean(accessContext.is_admin) : await userIsAdmin(supabase);
    if (!allowed) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      url.searchParams.set("admin", "required");
      return NextResponse.redirect(url);
    }
  }

  return response;
}
