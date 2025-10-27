"use client";

import { Filter, X, Search } from "lucide-react";
import FadeIn from "../animations/FadeIn";
import SlideIn from "../animations/SlideIn";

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

export default function MapFilters({ 
  q, 
  setQ, 
  estado, 
  setEstado, 
  municipio, 
  setMunicipio, 
  nivel, 
  setNivel, 
  modalidad, 
  setModalidad, 
  clearFilters, 
  activeFiltersCount, 
  estados, 
  municipios 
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
              <h2 className="font-semibold text-gray-800 text-lg">Filtros de Escuelas</h2>
              {activeFiltersCount > 0 && (
                <span className="px-3 py-1 bg-green-600 text-white text-sm font-medium rounded-full animate-pulse">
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
            </div>
          </div>

          <SlideIn direction="up" delay={200} duration={600}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Búsqueda */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Buscar escuela..."
                  className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white hover:border-gray-400"
                />
              </div>

              {/* Estado */}
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                className="px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white hover:border-gray-400 cursor-pointer"
              >
                <option value="">Seleccionar Estado</option>
                {estados.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>

              {/* Municipio */}
              <select
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                disabled={!estado}
                className="px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed hover:border-gray-400 cursor-pointer"
              >
                <option value="">{estado ? "Seleccionar Municipio" : "Selecciona un estado"}</option>
                {municipios.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              {/* Nivel */}
              <select
                value={nivel}
                onChange={(e) => setNivel(e.target.value)}
                className="px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white hover:border-gray-400 cursor-pointer"
              >
                <option value="">Seleccionar Nivel</option>
                {Object.entries(NIVELES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>

              {/* Modalidad */}
              <select
                value={modalidad}
                onChange={(e) => setModalidad(e.target.value)}
                className="px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-white hover:border-gray-400 cursor-pointer"
              >
                <option value="">Seleccionar Modalidad</option>
                {Object.entries(MODALIDADES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </SlideIn>
        </div>
      </section>
    </FadeIn>
  );
}


