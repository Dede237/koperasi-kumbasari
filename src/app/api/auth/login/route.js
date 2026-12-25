import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { name, password } = await request.json();

    const response = await fetch(`${process.env.LARAVEL_API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ name, password }),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          message: data.message || "Login Gagal",
          errors: data.errors || null,
        },
        { status: response.status },
      );
    }

    const token = data.data.token;

    if (!token) {
      return NextResponse.json(
        { message: "Token tidak ditemukan dari Laravel API." },
        { status: 500 },
      );
    }

    const result = NextResponse.json({
      message: "Login berhasil.",
      user: data.user || null,
    });

    result.cookies.set("auth_token", token, {
      httpOnly: true,
      secure:
        process.env.NODE_ENV === "production" &&
        process.env.APP_URL?.startsWith("https://"),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return result;
  } catch (error) {
    return NextResponse.json(
      { message: "Tidak dapat terhubung ke server." },
      { status: 500 },
    );
  }
}
