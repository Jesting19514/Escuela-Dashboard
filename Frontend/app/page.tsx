"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootRedirect() {
  const router = useRouter();

  useEffect(() => {
    // apenas entre al sitio ("/"), redirige a /login
    router.replace("/login");
  }, [router]);

  return null; // no muestra nada, solo redirige
}
