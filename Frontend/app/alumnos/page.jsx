"use client";
import ProtectedRoute from "../../components/ProtectedRoute";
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
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FilterSection from "../../components/alumnos/FilterSection";
import AlumnosGrid from "../../components/alumnos/AlumnosGrid";
import Pagination from "../../components/alumnos/Pagination";
import FadeIn from "../../components/animations/FadeIn";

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
    <ProtectedRoute>
    <div className="flex flex-col min-h-screen bg-gray-50">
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
      <Header title="Gestión de Alumnos" />

      {/* 🔹 FILTROS */}
      <FilterSection
        q={q}
        setQ={setQ}
        carrera={carrera}
        setCarrera={setCarrera}
        status={status}
        setStatus={setStatus}
        clearFilters={clearFilters}
        activeFiltersCount={activeFiltersCount}
        handleOpenModal={handleOpenModal}
      />

      {/* 🔹 CONTENIDO PRINCIPAL */}
      <main className="flex-1 overflow-hidden p-6">
        <div className="h-full">
          {/* 📊 ESTADÍSTICAS */}
          <FadeIn delay={0} duration={600}>
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-800">Resultados de Búsqueda</h3>
                <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm font-semibold">
                  {data?.total?.toLocaleString() ?? 0} alumnos encontrados
                </span>
              </div>
            </div>
          </FadeIn>

          {/* 📋 TARJETAS DE ALUMNOS */}
          <div className="h-[calc(100%-120px)] overflow-y-auto">
            <AlumnosGrid
              results={results}
              isLoading={isLoading}
              handleOpenModal={handleOpenModal}
              setShowDeleteConfirm={setShowDeleteConfirm}
            />
          </div>

          {/* 🔢 PAGINACIÓN */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            goToPage={goToPage}
            goToNextPage={goToNextPage}
            goToPrevPage={goToPrevPage}
            data={data}
          />
        </div>
      </main>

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

      {/* 🔹 FOOTER */}
      <Footer />
    </div>
    </ProtectedRoute>
  );
}
