"use client";

import { useState, useMemo, useEffect } from "react";
import useSWR from "swr";
import {
  User,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  School,
  Calendar,
  MapPin,
  Plus,
  Edit,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import AlumnoModal from "../../components/AlumnoModal";

const fetcher = (url) => fetch(url).then((r) => r.json());

// Debounce de búsqueda
function useDebounce(value, delay = 600) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const STATUS_OPTIONS = ["Realizando", "Terminado", "Cancelado"];

const STATUS_COLORS = {
  Realizando: "bg-gradient-to-r from-blue-400 to-blue-600 shadow-blue-200",
  Terminado: "bg-gradient-to-r from-green-400 to-green-600 shadow-green-200", 
  Cancelado: "bg-gradient-to-r from-red-400 to-red-600 shadow-red-200",
};

export default function AlumnosPage() {
  const [q, setQ] = useState("");
  const [carrera, setCarrera] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [showFilters, setShowFilters] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAlumno, setEditingAlumno] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const limit = 12;

  const debouncedQ = useDebounce(q, 600);

  // Query principal
  const query = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("limit", String(limit));
    if (debouncedQ) p.set("q", debouncedQ);
    if (carrera) p.set("carrera", carrera);
    if (status) p.set("status", status);
    return `/api/alumnos?${p.toString()}`;
  }, [debouncedQ, carrera, status, page]);

  const { data, isLoading, mutate } = useSWR(query, fetcher, { revalidateOnFocus: false });
  const results = data?.results ?? [];

  const clearFilters = () => {
    setQ("");
    setCarrera("");
    setStatus("");
    setSelected(null);
    setPage(1);
  };

  const activeFiltersCount = [q, carrera, status].filter(Boolean).length;

  // Funciones de paginación
  const totalPages = Math.ceil((data?.total || 0) / limit);
  const currentPage = page;
  
  const goToPage = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setPage(currentPage + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setPage(currentPage - 1);
    }
  };

  // Funciones para manejar el modal
  const handleOpenModal = (alumno = null) => {
    setEditingAlumno(alumno);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAlumno(null);
  };

  const handleSaveAlumno = () => {
    mutate(); // Refrescar los datos
  };

  // Función para eliminar alumno
  const handleDeleteAlumno = async (alumnoId) => {
    try {
      const response = await fetch(`/api/alumnos/${alumnoId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        mutate(); // Refrescar los datos
        setShowDeleteConfirm(null);
      } else {
        alert("Error al eliminar alumno");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Error de conexión");
    }
  };

  return (
    <main className="flex flex-col h-screen bg-gray-50">
      <style jsx global>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }

        .animate-slide-down {
          animation: slideDown 0.3s ease-out;
        }
        
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out;
        }

        .skeleton {
          background: linear-gradient(90deg, #f5f5f5 25%, #e5e5e5 50%, #f5f5f5 75%);
          background-size: 1000px 100%;
          animation: shimmer 2s infinite;
        }
      `}</style>

      {/* 🔹 HEADER */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-full px-6 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-gray-100 flex items-center justify-center">
              <Image
                src="/LogoNormal.png" 
                alt="Logo del sistema"
                width={24}
                height={24}
                className="rounded-sm"
                priority
              />
            </div>
            <div>
              <h1 className="font-semibold text-lg text-gray-900">
                Gestión de Alumnos
              </h1>
              <p className="text-xs text-gray-500">Benemérita Escuela Normal Manuel Ávila Camacho</p>
            </div>
          </div>

          <div className="flex space-x-1">
            {["Inicio", "Mapa", "Reportes", "Alumnos"].map((b, i) => (
              <button
                key={b}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                  b === "Alumnos" 
                    ? "bg-gray-800 text-white" 
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                }`}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="bg-gray-100 p-2 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors duration-200">
            <User className="w-4 h-4 text-gray-600" />
          </div>
        </div>
      </header>

      {/* 🔹 FILTROS */}
      <section className="bg-white border-b border-gray-200">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <h2 className="font-medium text-gray-700">Filtros</h2>
              {activeFiltersCount > 0 && (
                <span className="px-2 py-0.5 bg-gray-800 text-white text-xs font-medium rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors duration-200 flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Limpiar
                </button>
              )}
              <button
                onClick={() => handleOpenModal()}
                className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors duration-200 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Nuevo Alumno
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar alumno..."
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 bg-white"
              />
            </div>

            <select
              value={carrera}
              onChange={(e) => setCarrera(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 bg-white cursor-pointer"
            >
              <option value="">Carrera</option>
              <option value="Educación Primaria">Educación Primaria</option>
              <option value="Educación Preescolar">Educación Preescolar</option>
              <option value="Educación Especial">Educación Especial</option>
              <option value="Educación Física">Educación Física</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 bg-white cursor-pointer"
            >
              <option value="">Status</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 🔹 CONTENIDO PRINCIPAL */}
      <section className="flex-1 overflow-hidden p-6">
        <div className="h-full">
          {/* 📊 ESTADÍSTICAS */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-sm text-gray-700">Resultados</h3>
              <span className="px-2 py-1 bg-gray-200 rounded-md text-xs font-medium text-gray-600">
                {data?.total?.toLocaleString() ?? 0} alumnos
              </span>
            </div>
          </div>

          {/* 📋 TARJETAS DE ALUMNOS */}
          <div className="h-[calc(100%-120px)] overflow-y-auto">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="border rounded-lg p-4 space-y-3 skeleton animate-pulse">
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                    <div className="h-6 bg-gray-300 rounded w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <GraduationCap className="w-12 h-12 mb-3 opacity-30" />
                <p className="text-sm font-medium">No se encontraron alumnos</p>
                <p className="text-xs mt-1">Intenta ajustar los filtros de búsqueda</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {results.map((alumno) => (
                  <div
                    key={alumno._id}
                    className="group border rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-md bg-white hover:border-gray-300 relative"
                  >
                    {/* Status Dot */}
                    <div className="absolute top-3 right-3">
                      <div className={`relative w-4 h-4 rounded-full ${STATUS_COLORS[alumno.status]} shadow-lg animate-pulse`} 
                           title={alumno.status}>
                        <div className="absolute inset-0 rounded-full bg-white opacity-30 animate-ping"></div>
                        <div className="absolute inset-1 rounded-full bg-white opacity-50"></div>
                      </div>
                    </div>

                    <div className="flex items-start justify-between mb-3 pr-6">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-md bg-gray-100 group-hover:bg-gray-200 transition-colors duration-200">
                          <User className="w-4 h-4 text-gray-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-sm text-gray-900 line-clamp-1">
                            {alumno.nombre}
                          </h4>
                          <p className="text-xs text-gray-500">#{alumno.matricula}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => handleOpenModal(alumno)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors duration-200"
                          title="Editar alumno"
                        >
                          <Edit className="w-3 h-3 text-gray-500" />
                        </button>
                        <button 
                          onClick={() => setShowDeleteConfirm(alumno._id)}
                          className="p-1 hover:bg-gray-100 rounded transition-colors duration-200"
                          title="Eliminar alumno"
                        >
                          <Trash2 className="w-3 h-3 text-gray-500" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <GraduationCap className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span className="line-clamp-1">{alumno.carrera}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <School className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span className="line-clamp-1">{alumno.escuelaServicio}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Calendar className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span>{new Date(alumno.fechaInicio).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 🔢 PAGINACIÓN */}
          {totalPages > 1 && (
            <div className="mt-6 bg-gray-50 border-t border-gray-200 px-4 py-3 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>Página {currentPage} de {totalPages}</span>
                  <span className="text-gray-400">•</span>
                  <span>{data?.total?.toLocaleString() ?? 0} alumnos total</span>
                </div>
                
                <div className="flex items-center gap-1">
                  <button
                    onClick={goToPrevPage}
                    disabled={currentPage === 1}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  {/* Botones de páginas */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => goToPage(pageNum)}
                          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 ${
                            currentPage === pageNum
                              ? "bg-gray-800 text-white"
                              : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Modal de Alumno */}
      <AlumnoModal
        isOpen={showModal}
        onClose={handleCloseModal}
        onSave={handleSaveAlumno}
        editingAlumno={editingAlumno}
      />

      {/* Modal de Confirmación de Eliminación */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-full">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Confirmar Eliminación
                </h3>
              </div>
              <p className="text-gray-600 mb-6">
                ¿Estás seguro de que quieres eliminar este alumno? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors duration-200"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleDeleteAlumno(showDeleteConfirm)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors duration-200"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
