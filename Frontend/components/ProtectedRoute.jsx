"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/profile`, {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          // No hay sesión o token inválido
          router.replace("/login");
          return;
        }

        const data = await res.json();

        // Si la ruta requiere admin, verifica el rol del usuario
        if (requireAdmin) {
          const role = data.role; 

    
          const isAdmin =
            role === "admin";

          if (!isAdmin) {
            router.replace("/home"); // manda a home si no es admin
            return;
          }
        }

        setChecking(false);
      } catch (err) {
        console.error(err);
        router.replace("/login");
      }
    };

    checkAuth();
  }, [router, requireAdmin]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">Verificando sesión...</p>
      </div>
    );
  }

  return <>{children}</>;
}
