// app/page.tsx (raíz "/")
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function RootRedirect() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API}/api/profile`, {
          credentials: "include",
        });
        router.replace(res.ok ? "/home" : "/login");
      } catch {
        router.replace("/login");
      }
    })();
  }, [router]);

  return null;
}
