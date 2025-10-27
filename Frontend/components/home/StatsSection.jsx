"use client";

import { 
  GraduationCap, 
  School, 
  BookOpen, 
  Target
} from "lucide-react";

export default function StatsSection({ estadisticas, isLoading, error }) {
  const defaultStats = {
    resumen: {
      totalAlumnos: 0,
      alumnosRealizando: 0,
      totalEscuelas: 0,
      totalCarreras: 0
    }
  };

  const stats = estadisticas || defaultStats;
  const resumen = stats.resumen || defaultStats.resumen;

  const statsCards = [
    {
      icon: <GraduationCap className="w-6 h-6 text-blue-600" />,
      title: "Total Alumnos",
      value: isLoading ? "..." : resumen.totalAlumnos?.toLocaleString() || "0"
    },
    {
      icon: <Target className="w-6 h-6 text-green-600" />,
      title: "Alumnos Activos",
      value: isLoading ? "..." : resumen.alumnosRealizando?.toLocaleString() || "0"
    },
    {
      icon: <School className="w-6 h-6 text-purple-600" />,
      title: "Escuelas",
      value: isLoading ? "..." : resumen.totalEscuelas?.toLocaleString() || "0"
    },
    {
      icon: <BookOpen className="w-6 h-6 text-orange-600" />,
      title: "Carreras",
      value: isLoading ? "..." : resumen.totalCarreras || "0"
    }
  ];

  if (error) {
    return (
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-red-800 mb-2">
              Error de Conexión
            </h3>
            <p className="text-sm text-red-600">
              No se puede conectar con el servidor. Verifica que el backend esté ejecutándose.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          Estadísticas Generales
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((stat, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-3">
                {stat.icon}
                <p className="text-sm text-gray-600 font-medium">
                  {stat.title}
                </p>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


