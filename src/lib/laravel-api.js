import "server-only";
import { cookies } from "next/headers";

export async function laravelApi(path, options = {}) {
    const cookieStore = await cookies();

    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
        throw new Error("UNAUTHORIZED");
    }

    const response = await fetch(
        `${process.env.LARAVEL_API_URL}${path}`,
        {
            ...options,
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
                ...options.headers,
            },
            cache: "no-store",
        }
    );

    return response;
}