import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Belum login." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    console.log

    const response = await fetch(
      `${process.env.LARAVEL_API_URL}/v1/angsuran?${searchParams}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });

  } catch (error) {
    console.error("Angsuran API error:", error);

    return NextResponse.json(
      { message: "Server tidak dapat dihubungi." },
      { status: 503 }
    );
  }
}