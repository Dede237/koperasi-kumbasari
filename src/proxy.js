import { NextResponse } from "next/server";

export async function proxy(request) {
  const token = request.cookies.get("auth_token")?.value;

  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin");

  const isLoginRoute = pathname === "/login";

  const loginUrl = new URL("/login", request.url);
  const adminUrl = new URL("/admin/reminder", request.url);

  // 1. Belum login dan membuka halaman admin.
  if (isAdminRoute && !token) {
    return NextResponse.redirect(loginUrl);
  }

  // 2. Route public selain login tidak perlu validasi.
  if (!isAdminRoute && !isLoginRoute) {
    return NextResponse.next();
  }

  // 3. Belum login dan membuka halaman login.
  if (!token) {
    return NextResponse.next();
  }

  try {
    // 4. Validasi token ke Laravel.
    const response = await fetch(`${process.env.LARAVEL_API_URL}/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    // 5. Token tidak valid atau sudah dicabut.
    if (response.status === 401) {
      const redirectResponse = NextResponse.redirect(loginUrl);

      redirectResponse.cookies.delete("auth_token");
      redirectResponse.cookies.delete("user_id");

      return redirectResponse;
    }

    // 6. Laravel mengalami masalah.
    if (!response.ok) {
      return new NextResponse("Layanan autentikasi sedang tidak tersedia.", {
        status: 503,
      });
    }

    // 7. Token valid, tetapi pengguna membuka halaman login.
    if (isLoginRoute) {
      return NextResponse.redirect(adminUrl);
    }

    // 8. Token valid dan membuka halaman admin.
    return NextResponse.next();
  } catch (error) {
    console.error("Proxy authentication error:", error);

    const errorUrl = new URL("/", request.url);

    return NextResponse.redirect(errorUrl);
  }
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
