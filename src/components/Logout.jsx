"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        alert("Gagal melakukan logout, silahkan coba lagi");
      }
    } catch (err) {
      console.error("Error logout: ", err);
      alert("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className="bg-error text-error cursor-pointer rounded-full border-2 border-(--text-error) px-3 lg:px-4 lg:text-xl lg:font-bold"
      onClick={handleLogout}
      disabled={loading}
    >
      {loading ? "Keluar..." : "Logout"}
    </button>
  );
}
