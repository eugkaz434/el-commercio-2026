import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isLocalMode } from "@/lib/mode";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin-auth";

/**
 * Guards /admin routes. Access is granted by the username/password admin cookie
 * (works in every mode) or, in Supabase mode, a valid Supabase admin session.
 */
export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/admin/login";
  const isAdminRoute = pathname.startsWith("/admin");

  const hasCredential =
    request.cookies.get(ADMIN_COOKIE)?.value === adminToken();

  const redirectToLogin = () => {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  };
  const redirectToDashboard = () => {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  };

  // Credential cookie present → treat as logged in everywhere.
  if (hasCredential) {
    if (isLoginPage) return redirectToDashboard();
    return NextResponse.next({ request });
  }

  // No credential cookie. In local mode there's no other auth → guard directly.
  if (isLocalMode()) {
    if (isAdminRoute && !isLoginPage) return redirectToLogin();
    return NextResponse.next({ request });
  }

  // Supabase mode: also honour a Supabase session (keeps email logins working).
  let supabaseResponse = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isAdminRoute && !isLoginPage && !user) return redirectToLogin();
  if (isLoginPage && user) return redirectToDashboard();

  return supabaseResponse;
}
