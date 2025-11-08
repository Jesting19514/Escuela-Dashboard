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
    // Verifica si el usuario ya tiene sesión activa
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API}/api/profile`, {
          credentials: "include", // 👈 manda la cookie al backend
        });

        if (res.ok) {
          // Si el backend confirma que hay sesión válida, redirige
          router.replace("/");
          return;
        }
      } catch (error) {
        console.error("Error verificando sesión:", error);
      }
      // Si no hay sesión, ya puede ver el login
      setChecking(false);
    };

    checkAuth();
  }, [router]);

  // Mientras verifica, puedes mostrar un loader o nada
  if (checking) return null;

  // Si no tiene sesión, muestra el login
  return (
    <div className="flex min-h-screen">
      {/* Lado izquierdo: formulario */}
      <div className="w-1/2 flex items-center justify-center bg-gray-50 p-12">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>

      {/* Lado derecho: slider de imágenes */}
      <div className="w-1/2 hidden lg:block relative overflow-hidden">
        <ImageSlider />
      </div>
    </div>
  );
}
