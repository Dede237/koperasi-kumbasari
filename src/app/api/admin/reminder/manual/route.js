import { NextResponse } from "next/server";
import { laravelApi } from "@/lib/laravel-api";

export async function POST(request) {
  try {
    const body = await request.json();

    // Validasi sederhana
    if (!Array.isArray(body.recipients) || body.recipients.length === 0) {
      return NextResponse.json(
        { message: "Penerima belum dipilih." },
        { status: 422 },
      );
    }

    const response = await laravelApi("/v1/reminder/manual", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Manual reminder error:", error);

    return NextResponse.json(
      {
        message:
          error.message === "UNAUTHORIZED"
            ? "Sesi login telah berakhir."
            : "Tidak dapat menghubungi server.",
      },
      {
        status: error.message === "UNAUTHORIZED" ? 401 : 503,
      },
    );
  }
}
