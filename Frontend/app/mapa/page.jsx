"use client";
import ProtectedRoute from "../../components/ProtectedRoute";
import { useState, useMemo, useEffect } from "react";
import useSWR from "swr";
import dynamic from "next/dynamic";
import {
  School,
  MapPin,
  Home,
  Search,
  Filter,
  X,
  Globe,
  Building2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useMap } from "react-leaflet";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import MapFilters from "../../components/mapa/MapFilters";
import SchoolsList from "../../components/mapa/SchoolsList";
import FadeIn from "../../components/animations/FadeIn";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Carga dinámica de Leaflet (solo cliente)
const MapContainer = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then((mod) => mod.Marker), { ssr: false });

// Nombre principal: prioriza "Nombre de la Unidad Económica"
const getNombreEscuela = (escuela) =>
  escuela?.["Nombre de la Unidad Económica"] ||
  escuela?.NOMBRECT ||
  escuela?.["Razón social"] ||
  "Escuela";

// Corrige el mapa cuando se renderiza en flexbox
function ForceResize() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 300);
  }, [map]);
  return null;
}

// Hace zoom hacia la escuela seleccionada
function FlyToSelected({ selected }) {
  const map = useMap();
  useEffect(() => {
    const coords = getCoordsFromEscuela(selected);
    if (!coords) return;
    const [lng, lat] = coords;
    map.flyTo([lat, lng], 16, { duration: 0.8 });
  }, [map, selected]);
  return null;
}

// Obtiene coordenadas en formato [lng, lat] usando geometry o location { lat, lon }
function getCoordsFromEscuela(escuela) {
  const coords = escuela?.geometry?.coordinates;
  if (Array.isArray(coords) && coords.length === 2) return coords;

  const loc = escuela?.location;
  if (loc && typeof loc.lat === "number" && typeof loc.lon === "number") {
    return [loc.lon, loc.lat];
  }

  const lat = escuela?.Latitud;
  const lon = escuela?.Longitud;
  if (typeof lat === "number" && typeof lon === "number") return [lon, lat];

  return null;
}

const fetcher = (url) => fetch(url).then((r) => r.json());

// debounce de búsqueda
function useDebounce(value, delay = 600) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

// Diccionarios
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

// Ícono para las escuelas
const schoolIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1076/1076325.png",
  iconSize: [24, 24],
  iconAnchor: [12, 24],
  popupAnchor: [0, -20],
});

export default function Page() {
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [nivel, setNivel] = useState("");
  const [modalidad, setModalidad] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [showFilters] = useState(true);
  const limit = 50;

  const debouncedQ = useDebounce(q, 600);

  // Datos de filtros
  const { data: dataEstados } = useSWR("/api/filtros?tipo=estados", fetcher);
  const estados = dataEstados?.estados ?? [];

  const { data: dataMunicipios } = useSWR(
    estado ? `/api/filtros?tipo=municipios&estado=${encodeURIComponent(estado)}` : null,
    fetcher
  );
  const municipios = dataMunicipios?.municipios ?? [];

  // Query principal
  const query = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("limit", String(limit));
    if (debouncedQ) p.set("q", debouncedQ);
    if (estado) p.set("estado", estado);
    if (municipio) p.set("municipio", municipio);
    if (nivel) p.set("nivel", nivel);
    if (modalidad) p.set("modalidad", modalidad);
    return `/api/escuelas?${p.toString()}`;
  }, [debouncedQ, estado, municipio, nivel, modalidad, page]);

  const { data, isLoading } = useSWR(query, fetcher, { revalidateOnFocus: false });
  const results = data?.results ?? [];

  // Alumnos por escuela seleccionada
  const alumnosUrl = selected
    ? `/api/alumnos?escuelaServicio=${encodeURIComponent(getNombreEscuela(selected))}&q=${encodeURIComponent(getNombreEscuela(selected))}&limit=100`
    : null;
  const { data: alumnosData, isLoading: isLoadingAlumnos, isValidating: isValidatingAlumnos } = useSWR(
    alumnosUrl,
    fetcher,
    { revalidateOnFocus: false }
  );
  const alumnos = alumnosData?.results ?? [];

  useEffect(() => setMunicipio(""), [estado]);

  // Centro del mapa (México o escuela seleccionada)
  const center = useMemo(() => {
    const selectedCoords = getCoordsFromEscuela(selected);
    if (selectedCoords) {
      const [lng, lat] = selectedCoords;
      return [lat, lng];
    }
    return [23.6345, -102.5528];
  }, [selected]);

  const clearFilters = () => {
    setQ("");
    setEstado("");
    setMunicipio("");
    setNivel("");
    setModalidad("");
    setSelected(null);
    setPage(1);
  };

  const activeFiltersCount = [q, estado, municipio, nivel, modalidad].filter(Boolean).length;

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

        <Header title="Sistema de Geolocalización" />

        <MapFilters
          q={q}
          setQ={setQ}
          estado={estado}
          setEstado={setEstado}
          municipio={municipio}
          setMunicipio={setMunicipio}
          nivel={nivel}
          setNivel={setNivel}
          modalidad={modalidad}
          setModalidad={setModalidad}
          clearFilters={clearFilters}
          activeFiltersCount={activeFiltersCount}
          estados={estados}
          municipios={municipios}
        />

        <main className="flex h-[calc(100vh-200px)] overflow-hidden">
          <div className="w-1/3 border-r border-gray-200 bg-white flex flex-col">
            <FadeIn delay={0} duration={600}>
              <div className="bg-gradient-to-r from-gray-50 to-green-50 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg text-gray-800">Escuelas Encontradas</h3>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-lg text-sm font-semibold">
                    {data?.total?.toLocaleString() ?? 0} escuelas
                  </span>
                </div>
              </div>
            </FadeIn>

            <div className="flex-1 overflow-y-auto p-6" style={{ maxHeight: "calc(100vh - 300px)" }}>
              <SchoolsList
                results={results}
                isLoading={isLoading}
                selected={selected}
                setSelected={setSelected}
                data={data}
              />
            </div>

            {totalPages > 1 && (
              <div className="bg-gray-50 border-t border-gray-200 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Página {currentPage} de {totalPages}</span>
                    <span className="text-gray-400">•</span>
                    <span>{data?.total?.toLocaleString() ?? 0} escuelas total</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <button
                      onClick={goToPrevPage}
                      disabled={currentPage === 1}
                      className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    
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

          <div className="w-2/3 h-full relative" style={{ height: "calc(100vh - 200px)" }}>
            {selected && (
              <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-gray-800 rounded-md">
                      <Building2 className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-gray-900">{getNombreEscuela(selected)}</h4>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <Globe className="w-3 h-3" />
                        {selected.NOM_LOC}, {selected.NOM_MUN}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                
                <div className="space-y-2 border-t border-gray-100 pt-3">
                  <div className="flex gap-1">
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                      {NIVELES[selected.NIVEL] ?? "N/D"}
                    </span>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                      {MODALIDADES[selected.MODALIDAD] ?? "N/D"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {selected && (
              <div className="absolute top-4 right-4 z-[1000] w-80 max-w-full bg-white border border-gray-200 rounded-xl shadow-2xl max-h-[70vh] overflow-hidden">
                <div className="flex items-start justify-between px-4 py-3 border-b border-gray-100">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold">Escuela</p>
                    <h4 className="text-sm font-bold text-gray-900 leading-snug">{getNombreEscuela(selected)}</h4>
                    <p className="text-xs text-gray-500">
                      {selected.NOM_LOC}, {selected.NOM_MUN}, {selected.NOM_ENT}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-150"
                  >
                    ×
                  </button>
                </div>
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between text-xs text-gray-600">
                  <span>Alumnos registrados</span>
                  {(isLoadingAlumnos || isValidatingAlumnos) && (
                    <span className="text-[11px] text-blue-600">Cargando...</span>
                  )}
                  {!isLoadingAlumnos && !isValidatingAlumnos && (
                    <span className="font-semibold text-gray-800">{alumnos.length}</span>
                  )}
                </div>
                <div className="max-h-[50vh] overflow-y-auto">
                  {alumnos.length === 0 && !isLoadingAlumnos && !isValidatingAlumnos ? (
                    <div className="p-4 text-sm text-gray-500 text-center">
                      No hay alumnos registrados en esta escuela.
                    </div>
                  ) : (
                    <ul className="divide-y divide-gray-100">
                      {alumnos.map((alumno) => (
                        <li key={alumno._id || alumno.matricula} className="px-4 py-3">
                          <p className="text-sm font-semibold text-gray-900">{alumno.nombre}</p>
                          <p className="text-xs text-gray-600">
                            Matrícula: {alumno.matricula || "N/D"}
                          </p>
                          {alumno.carrera && (
                            <p className="text-xs text-gray-600">Carrera: {alumno.carrera}</p>
                          )}
                          {alumno.status && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-[11px] rounded-full bg-gray-100 text-gray-700">
                              {alumno.status}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            <MapContainer
              center={center}
              zoom={selected ? 14 : 6}
              scrollWheelZoom
              className="w-full h-full rounded-tl-2xl"
              style={{ height: "calc(100vh - 200px)" }}
            >
              <ForceResize />
              <FlyToSelected selected={selected} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {results.map((e) => {
                const coords = getCoordsFromEscuela(e);
                if (!coords) return null;

                const [lng, lat] = coords;
                const nombre = getNombreEscuela(e);

                return (
                  <Marker
                    key={e._id || nombre + lat + lng}
                    position={[lat, lng]}
                    icon={schoolIcon}
                    eventHandlers={{ click: () => setSelected(e) }}
                  />
                );
              })}
            </MapContainer>
          </div>
        </main>

        <Footer />
      </div>
    </ProtectedRoute>
  );
}
