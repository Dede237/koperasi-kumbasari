"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });

      const result = await res.json();

      if (res.ok) {
        setName("");
        setPassword("");
        router.push("/admin/reminder")
        router.refresh();
      } else {
        setError(result.message || "Login gagal");
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lg: flex h-screen w-full items-center justify-center bg-cover lg:justify-start lg:bg-center lg:bg-no-repeat">
      <div className="bg-primary flex h-6/10 w-8/10 flex-col items-center justify-center gap-10 rounded-4xl p-5 lg:h-full lg:w-3/10 lg:gap-25 lg:rounded-l-none lg:p-15">
        <div className="flex w-full items-center justify-between">
          <Image
            className="h-10 w-auto lg:h-20"
            src={"/images/logo.png"}
            alt="..."
            width={100}
            height={100}
          />
          <h1 className="font-heading text-light text-xl font-bold lg:text-3xl">
            Koperasi Kumbasari
          </h1>
        </div>
        <div className="w-full">
          {error && <div className="text-light text-center font-heading text-light text-lg font-bold mb-3 lg:mb-5">{error}</div>}

          <form
            className="flex w-full flex-col gap-5 lg:gap-7"
            onSubmit={handleLogin}
          >
            <div className="flex flex-col gap-1">
              <label className="font-heading text-light text-lg font-bold">
                Username
              </label>
              <input
                className="h-8 rounded-lg bg-white px-1 lg:h-10"
                type="text"
                placeholder="Masukkan No Anggota/No Telepon"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="text-dark flex flex-col gap-1">
              <label className="font-heading text-light text-lg font-bold">
                Password
              </label>
              <input
                className="text-dark h-8 rounded-lg bg-white px-1 lg:h-10"
                type="password"
                placeholder="Masukkan Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="mt-2 flex justify-center">
              <button
                className="bg-accent text-light w-fit cursor-pointer rounded-2xl px-10 py-2 text-xl font-bold lg:text-3xl"
                type="submit"
                disabled={loading}
              >
                {loading ? "Memproses" : "Login"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
