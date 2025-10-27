"use client";

import { School, MapPin, Home, Navigation, Building2, Globe } from "lucide-react";
import ScaleIn from "../animations/ScaleIn";
import FadeIn from "../animations/FadeIn";

const NIVELES = {
  2: "Preescolar",
  3: "Primaria",
  4: "Secundaria",
  7: "CAM",
  8: "Educación Especial",
};

const MODALIDADES = {
  1: "General",
  2: "Secundaria Técnica",
  3: "Telesecundaria",
  4: "Secundaria para Trabajadores",
  5: "Indígena",
  6: "CONAFE",
};

export default function SchoolsList({ 
  results, 
  isLoading, 
  selected, 
  setSelected, 
  data 
}) {
  if (isLoading) {
    return (
      <FadeIn delay={0} duration={600}>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="border rounded-xl p-4 space-y-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </FadeIn>
    );
  }

  if (results.length === 0) {
    return (
      <FadeIn delay={0} duration={600}>
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <School className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No se encontraron escuelas</h3>
          <p className="text-sm text-gray-500 text-center max-w-sm">
            Intenta ajustar los filtros de búsqueda para encontrar escuelas en el área seleccionada.
          </p>
        </div>
      </FadeIn>
    );
  }

  return (
    <div className="space-y-4">
      {results.map((escuela, index) => {
        const direccion = [escuela.P4A, escuela.P4B, escuela.P4C, escuela.P4E, escuela.P4F, escuela.P4G]
          .filter(Boolean)
          .join(" ");
        const referencias = [escuela.P4H, escuela.P4I, escuela.P4J, escuela.P4K]
          .filter(Boolean)
          .join(", ");

        return (
          <ScaleIn key={escuela._id} delay={index * 100} duration={600} scale={0.9}>
            <div
              onClick={() => setSelected(escuela)}
              className={`group border rounded-xl p-4 cursor-pointer transition-all duration-300 hover:shadow-xl ${
                selected?._id === escuela._id
                  ? "border-green-400 bg-green-50 shadow-lg"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-3 flex-1">
                  <div className={`p-2 rounded-lg transition-all duration-300 ${
                    selected?._id === escuela._id 
                      ? "bg-green-600 text-white" 
                      : "bg-gray-100 group-hover:bg-green-100"
                  }`}>
                    <School className="w-4 h-4" />
                  </div>
                  <span className="line-clamp-2">{escuela.NOMBRECT}</span>
                </h3>
              </div>

              <div className="space-y-3">
                <p className="flex items-center gap-2 text-xs text-gray-600">
                  <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                  <span className="truncate">{escuela.NOM_LOC}, {escuela.NOM_MUN}, {escuela.NOM_ENT}</span>
                </p>
                
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                    {NIVELES[escuela.NIVEL] ?? "—"}
                  </span>
                  <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                    {MODALIDADES[escuela.MODALIDAD] ?? "—"}
                  </span>
                </div>

                {direccion && (
                  <p className="flex items-start gap-2 text-xs text-gray-500">
                    <Home className="w-3 h-3 text-gray-400 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{direccion}</span>
                  </p>
                )}
                
                {referencias && (
                  <p className="flex items-start gap-2 text-xs text-gray-500">
                    <Navigation className="w-3 h-3 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-1">Entre: {referencias}</span>
                  </p>
                )}
              </div>
            </div>
          </ScaleIn>
        );
      })}
    </div>
  );
}


