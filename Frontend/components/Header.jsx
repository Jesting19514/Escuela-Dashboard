"use client";

import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { User, Home, Map, BarChart2, Users } from "lucide-react";

export default function Header({ title = "Sistema de Gestión", subtitle = "Benemérita Escuela Normal Manuel Ávila Camacho" }) {
  const router = useRouter();
  const pathname = usePathname();

  // Define los botones de navegación
  const menu = [
    { name: "Inicio", path: "/home", icon: <Home className="w-4 h-4 mr-1" /> },
    { name: "Mapa", path: "/mapa", icon: <Map className="w-4 h-4 mr-1" /> },
    { name: "Reportes", path: "/reportes", icon: <BarChart2 className="w-4 h-4 mr-1" /> },
    { name: "Alumnos", path: "/alumnos", icon: <Users className="w-4 h-4 mr-1" /> },
  ];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-full px-6 py-3 flex items-center justify-between">
        {/* 🔹 Logo y título */}
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-gray-100 flex items-center justify-center">
            <Image
              src="/LogoNormal.png"
              alt="Logo del sistema"
              width={28}
              height={28}
              className="rounded-sm"
              priority
            />
          </div>
          <div>
            <h1 className="font-semibold text-lg text-gray-900">{title}</h1>
            <p className="text-xs text-gray-500">{subtitle}</p>
          </div>
        </div>

        {/* 🔹 Navegación */}
        <nav className="flex space-x-2">
          {menu.map((item) => {
            const active = pathname === item.path;
            return (
              <button
                key={item.name}
                onClick={() => router.push(item.path)}
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                  active
                    ? "bg-gray-800 text-white"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                }`}
              >
                {item.icon}
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* 🔹 Usuario */}
        <div className="bg-gray-100 p-2 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors duration-200">
          <User className="w-4 h-4 text-gray-600" />
        </div>
      </div>
    </header>
  );
}
