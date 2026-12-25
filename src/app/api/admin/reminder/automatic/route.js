import { NextResponse } from "next/server";
import { laravelApi } from "@/lib/laravel-api";

export async function POST(request) {
  try {
    const body = await request.json();

    if (!Array.isArray(body.recipients) || body.recipients.length === 0) {
      return NextResponse.json(
        { message: "Pilih minimal satu penerima." },
        { status: 422 }
      );
    }

    const response = await laravelApi("/v1/reminder/automatic", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch (error) {
    console.error("Automatic reminder error:", error);

    return NextResponse.json(
      {
        message:
          error.message === "UNAUTHORIZED"
            ? "Sesi login telah berakhir."
            : "Tidak dapat menghubungi server.",
      },
      {
        status: error.message === "UNAUTHORIZED" ? 401 : 503,
      }
    );
  }
}