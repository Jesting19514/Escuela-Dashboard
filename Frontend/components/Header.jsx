"use client";

import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { User, Home, Map, BarChart2, Users, UserPlus } from "lucide-react";

//Constante para leer el url del backend para funciones 
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function Header({
  title = "Sistema de Gestión",
  subtitle = "Personaliza este sistema con la información de tu institución",
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [openMenu, setOpenMenu] = useState(false);
  const menuRef = useRef(null);

  const [role, setRole] = useState(null); //Guardamos el rol del usuario

  // Cargar rol del usuario para mostrar barra de admin/user
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/profile`, {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          // si no hay sesión, simplemente no seteamos rol
          return;
        }

        const data = await res.json();
        setRole(data.role); 
      } catch (err) {
        console.error("Error obteniendo perfil en Header:", err);
      }
    };

    fetchProfile();
  }, []);

  const isAdmin = role
    ? ["admin"].includes(
        String(role).trim().toLowerCase()
      )
    : false;

  // Menu base
  const baseMenu = [
    { name: "Inicio", path: "/home", icon: <Home className="w-4 h-4 mr-1" /> },
    { name: "Mapa", path: "/mapa", icon: <Map className="w-4 h-4 mr-1" /> },
    {
      name: "Reportes",
      path: "/reportes",
      icon: <BarChart2 className="w-4 h-4 mr-1" />,
    },
    {
      name: "Alumnos",
      path: "/alumnos",
      icon: <Users className="w-4 h-4 mr-1" />,
    },
  ];

  // Si es admin, agregamos la opción extra de /register
  const menu = isAdmin
    ? [
        ...baseMenu,
        {
          name: "Registrar usuario",
          path: "/register",
          icon: <UserPlus className="w-4 h-4 mr-1" />,
        },
        {
          name: "Escuelas",
          path: "/admin/escuelas",
          icon: <Map className="w-4 h-4 mr-1" />,
        },
      ]
    : baseMenu;

  // Se cierra el recuadro cuando se da click afuera 
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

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
            {role && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md mt-1 ${
                  isAdmin ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                }`}
              >
                {isAdmin ? "Admin" : "Usuario"}
              </span>
            )}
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
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpenMenu(!openMenu)}
            className="bg-gray-100 p-2 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors duration-200"
          >
            <User className="w-4 h-4 text-gray-600" />
          </button>

          {/* Menu para perfil */}
          {openMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-white border shadow-lg rounded-xl py-2">
              <button
                onClick={() => router.push("/profile")}
                className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
              >
                Perfil
              </button>

              <button
                onClick={async () => {
                  await fetch(`${API_BASE}/api/logout`, {
                    method: "POST",
                    credentials: "include", // para borrar la cookie "token"
                  });

                  router.push("/login");
                }}
                className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
