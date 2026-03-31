"use client";

import { Users, Map, BarChart3 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function HeroSection() {
  const router = useRouter();

  const features = [
    {
      icon: <Users className="w-8 h-8 text-blue-600" />,
      title: "Gestión de Alumnos",
      description: "Administra la información de estudiantes",
      link: "/alumnos"
    },
    {
      icon: <Map className="w-8 h-8 text-green-600" />,
      title: "Mapa de Escuelas",
      description: "Visualiza las escuelas en el mapa",
      link: "/mapa"
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-purple-600" />,
      title: "Reportes",
      description: "Genera reportes y documentos",
      link: "/reportes"
    }
  ];

  return (
    <section className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Sistema de Gestión de Residencias
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Plataforma base para personalizar con la identidad de tu institución
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div 
              key={index} 
              onClick={() => router.push(feature.link)}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

