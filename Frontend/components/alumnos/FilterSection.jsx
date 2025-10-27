"use client";

import { useState } from "react";
import { Filter, X, Plus, Search } from "lucide-react";
import FadeIn from "../animations/FadeIn";
import SlideIn from "../animations/SlideIn";

const STATUS_OPTIONS = ["Realizando", "Terminado", "Cancelado"];

export default function FilterSection({ 
  q, 
  setQ, 
  carrera, 
  setCarrera, 
  status, 
  setStatus, 
  clearFilters, 
  activeFiltersCount, 
  handleOpenModal 
}) {
  return (
    <FadeIn delay={0} duration={600}>
      <section className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Filter className="w-5 h-5 text-gray-600" />
              </div>
              <h2 className="font-semibold text-gray-800 text-lg">Filtros de Búsqueda</h2>
              {activeFiltersCount > 0 && (
                <span className="px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-full animate-pulse">
                  {activeFiltersCount} activos
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all duration-200 flex items-center gap-2 hover:scale-105"
                >
                  <X className="w-4 h-4" />
                  Limpiar Filtros
                </button>
              )}
              <button
                onClick={() => handleOpenModal()}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all duration-200 flex items-center gap-2 hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <Plus className="w-4 h-4" />
                Nuevo Alumno
              </button>
            </div>
          </div>

          <SlideIn direction="up" delay={200} duration={600}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Búsqueda */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Buscar alumno por nombre..."
                  className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white hover:border-gray-400"
                />
              </div>

              {/* Carrera */}
              <select
                value={carrera}
                onChange={(e) => setCarrera(e.target.value)}
                className="px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white hover:border-gray-400 cursor-pointer"
              >
                <option value="">Seleccionar Carrera</option>
                <option value="Educación Primaria">Educación Primaria</option>
                <option value="Educación Preescolar">Educación Preescolar</option>
                <option value="Educación Especial">Educación Especial</option>
                <option value="Educación Física">Educación Física</option>
              </select>

              {/* Status */}
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white hover:border-gray-400 cursor-pointer"
              >
                <option value="">Seleccionar Status</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              {/* Botón de búsqueda avanzada */}
              <button className="px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-all duration-200 border border-gray-200 hover:border-gray-300">
                Búsqueda Avanzada
              </button>
            </div>
          </SlideIn>
        </div>
      </section>
    </FadeIn>
  );
}


