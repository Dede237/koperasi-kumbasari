import { NextResponse } from "next/server";
import { laravelApi } from "@/lib/laravel-api";

export async function PATCH(request, { params }) {
  try {
    const { id, action } = await params;

    // Batasi aksi yang diperbolehkan
    if (!["confirm", "skip"].includes(action)) {
      return NextResponse.json(
        { message: "Aksi tidak valid." },
        { status: 400 },
      );
    }

    const response = await laravelApi(
      `/v1/reminder/manual/${encodeURIComponent(id)}/${action}`,
      {
        method: "PATCH",
      },
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Recipient action error:", error);

    return NextResponse.json(
      {
        message:
          error.message === "UNAUTHORIZED"
            ? "Sesi login telah berakhir."
            : "Gagal memproses penerima.",
      },
      {
        status: error.message === "UNAUTHORIZED" ? 401 : 503,
      },
    );
  }
}
