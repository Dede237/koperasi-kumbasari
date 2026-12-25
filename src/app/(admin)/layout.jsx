"use client";

import NavbarAdmin from "@/components/Navbar/NavbarAdmin";
import { useEffect, useState } from "react";

export default function RootLayout({ children }) {
  const [nama, setNama] = useState("");

  useEffect(() => {
    async function getUser() {
      try {
        const response = await fetch(`/api/auth/me`);

        const result = await response.json();

        if (response.ok) {
          setNama(result.user.name);
        }
      } catch (err) {
        console.error(err);
      }
    }
    getUser();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <NavbarAdmin name={nama} />
      {children}
    </div>
  );
}
