// (auth)/login/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoginForm from "./LoginForm";
import ImageSlider from "./ImageSlider";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function LoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API}/api/profile`, {
          credentials: "include",
        });

        if (res.ok) {
          // 👉 Si tiene sesión, manda a /home (no a "/")
          router.replace("/home");
          return;
        }
      } catch (error) {
        console.error("Error verificando sesión:", error);
      }
      setChecking(false);
    };

    checkAuth();
  }, [router]);

  if (checking) return null;

  return (
    <div className="flex min-h-screen">
      <div className="w-1/2 flex items-center justify-center bg-gray-50 p-12">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>
      <div className="w-1/2 hidden lg:block relative overflow-hidden">
        <ImageSlider />
      </div>
    </div>
  );
}
