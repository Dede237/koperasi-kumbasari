import { NextResponse } from "next/server";
import { laravelApi } from "@/lib/laravel-api";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const response = await laravelApi(
      `/v1/reminder/status/${id}`,
      {
        method: "GET",
      }
    );

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch (error) {
    console.error("Reminder status error:", error);

    return NextResponse.json(
      {
        message:
          error.message === "UNAUTHORIZED"
            ? "Sesi login telah berakhir."
            : "Tidak dapat mengambil status reminder.",
      },
      {
        status: error.message === "UNAUTHORIZED" ? 401 : 503,
      }
    );
  }
}