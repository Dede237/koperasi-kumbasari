import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  try {
    if (token) {
      const response = await fetch(
        `${process.env.LARAVEL_API_URL}/logout`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      if (!response.ok && response.status !== 401) {
        return NextResponse.json(
          {
            success: false,
            message: "Logout gagal. Silakan coba kembali.",
          },
          { status: 502 }
        );
      }
    }

    const result = NextResponse.json({
      success: true,
      message: "Berhasil logout.",
    });

    result.cookies.delete("auth_token");
    result.cookies.delete("user_id");

    return result;

  } catch (error) {
    console.error("Logout error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Tidak dapat menghubungi server.",
      },
      { status: 503 }
    );
  }
}
