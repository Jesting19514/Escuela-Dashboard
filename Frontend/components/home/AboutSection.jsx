"use client";

import { Award, GraduationCap, Calendar } from "lucide-react";

export default function AboutSection() {
  const highlights = [
    {
      icon: <Award className="w-6 h-6 text-blue-600" />,
      text: "Configurable según tu trayectoria institucional"
    },
    {
      icon: <GraduationCap className="w-6 h-6 text-blue-600" />,
      text: "Adaptable a cualquier tipo de programa"
    },
    {
      icon: <Calendar className="w-6 h-6 text-blue-600" />,
      text: "Información y módulos totalmente personalizables"
    }
  ];

  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          Sobre la Institución
        </h2>
        
        <p className="text-gray-600 mb-8 max-w-3xl">
          Este espacio es una plantilla base para que puedas cargar y mostrar
          la información oficial de tu propia institución sin datos de ejemplo
          específicos.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {highlights.map((item, index) => (
            <div 
              key={index}
              className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-lg"
            >
              {item.icon}
              <span className="text-sm font-medium text-gray-700">
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

