"use client";

import { GraduationCap } from "lucide-react";
import AlumnoCard from "./AlumnoCard";
import FadeIn from "../animations/FadeIn";

export default function AlumnosGrid({ 
  results, 
  isLoading, 
  handleOpenModal, 
  setShowDeleteConfirm 
}) {
  if (isLoading) {
    return (
      <FadeIn delay={0} duration={600}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="border rounded-xl p-6 space-y-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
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
              <div className="h-8 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </FadeIn>
    );
  }

  if (results.length === 0) {
    return (
      <FadeIn delay={0} duration={600}>
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <GraduationCap className="w-12 h-12 text-gray-300" />
          </div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No se encontraron alumnos</h3>
          <p className="text-sm text-gray-500 text-center max-w-md">
            Intenta ajustar los filtros de búsqueda o verifica que hay datos en la base de datos.
          </p>
        </div>
      </FadeIn>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {results.map((alumno, index) => (
        <AlumnoCard
          key={alumno._id}
          alumno={alumno}
          index={index}
          handleOpenModal={handleOpenModal}
          setShowDeleteConfirm={setShowDeleteConfirm}
        />
      ))}
    </div>
  );
}


