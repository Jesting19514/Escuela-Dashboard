"use client";

import { useState, useMemo, useEffect } from "react";
import useSWR from "swr";
import dynamic from "next/dynamic";
import {
  School,
  MapPin,
  Layers,
  Home,
  User,
  Search,
  Loader2,
  Navigation,
  Filter,
  X,
  Globe,
  Building2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import MapClient from "./MapClient.jsx";
import { useMap } from "react-leaflet";
import Image from "next/image";



// ⚙️ Carga dinámica de Leaflet (solo del lado cliente)
const MapContainer = dynamic(
  () => import("react-leaflet").then((mod) => mod.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import("react-leaflet").then((mod) => mod.Popup),
  { ssr: false }
);

// 🧩 Corrige el mapa cuando se renderiza en flexbox
function ForceResize() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 300);
  }, [map]);
  return null;
}

const fetcher = (url) => fetch(url).then((r) => r.json());

// 🕓 debounce de búsqueda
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

  useEffect(() => setMunicipio(""), [estado]);

  // 📍 Centro del mapa (México o escuela seleccionada)
  const center = useMemo(() => {
    if (selected?.geometry?.coordinates) {
      const [lng, lat] = selected.geometry.coordinates;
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
                Sistema de Geolocalización
              </h1>
              <p className="text-xs text-gray-500">Benemérita Escuela Normal Manuel Ávila Camacho</p>
            </div>
          </div>

          <div className="flex space-x-1">
            {["Inicio", "Estadísticas", "Reportes", "Alumnos"].map((b, i) => (
              <button
                key={b}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors duration-200"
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
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Buscar escuela..."
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 bg-white"
                />
              </div>

              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 bg-white cursor-pointer"
              >
                <option value="">Estado</option>
                {estados.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>

              <select
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                disabled={!estado}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 bg-white disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer"
              >
                <option value="">{estado ? "Municipio" : "Selecciona un estado"}</option>
                {municipios.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={nivel}
                onChange={(e) => setNivel(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 bg-white cursor-pointer"
              >
                <option value="">Nivel</option>
                {Object.entries(NIVELES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>

              <select
                value={modalidad}
                onChange={(e) => setModalidad(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 bg-white cursor-pointer"
              >
                <option value="">Modalidad</option>
                {Object.entries(MODALIDADES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
        </div>
      </section>

      {/* 🔹 CONTENIDO PRINCIPAL */}
      <section className="flex flex-1 overflow-hidden">
        {/* 📋 PANEL IZQUIERDO (scroll propio) */}
        <div className="w-1/3 border-r border-gray-200 bg-white flex flex-col">
          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-sm text-gray-700">Resultados</h3>
              <span className="px-2 py-1 bg-gray-200 rounded-md text-xs font-medium text-gray-600">
                {data?.total?.toLocaleString() ?? 0} escuelas
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="border rounded-xl p-4 space-y-2 skeleton animate-pulse">
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <School className="w-12 h-12 mb-3 opacity-30" />
                <p className="text-sm font-medium">No se encontraron escuelas</p>
                <p className="text-xs mt-1">Intenta ajustar los filtros de búsqueda</p>
              </div>
            ) : (
              results.map((e, i) => {
                const direccion = [e.P4A, e.P4B, e.P4C, e.P4E, e.P4F, e.P4G]
                  .filter(Boolean)
                  .join(" ");
                const referencias = [e.P4H, e.P4I, e.P4J, e.P4K]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <div
                    key={e._id}
                    onClick={() => setSelected(e)}
                    className={`group border rounded-lg p-3 cursor-pointer transition-all duration-200 hover:shadow-md ${
                      selected?._id === e._id
                        ? "border-gray-400 bg-gray-50 shadow-sm"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-sm text-gray-900 flex items-center gap-2 flex-1">
                        <div className={`p-1 rounded-md transition-colors duration-200 ${
                          selected?._id === e._id 
                            ? "bg-gray-800" 
                            : "bg-gray-100 group-hover:bg-gray-200"
                        }`}>
                          <School className={`w-3 h-3 ${
                            selected?._id === e._id ? "text-white" : "text-gray-600"
                          }`} />
                        </div>
                        <span className="line-clamp-2">{e.NOMBRECT}</span>
                      </h3>
                    </div>

                    <div className="space-y-1.5">
                      <p className="flex items-center gap-2 text-xs text-gray-600">
                        <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                        <span className="truncate">{e.NOM_LOC}, {e.NOM_MUN}, {e.NOM_ENT}</span>
                      </p>
                      
                      <div className="flex flex-wrap gap-1 pt-1">
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                          {NIVELES[e.NIVEL] ?? "—"}
                        </span>
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                          {MODALIDADES[e.MODALIDAD] ?? "—"}
                        </span>
                      </div>

                      {direccion && (
                        <p className="flex items-start gap-2 text-xs text-gray-500 pt-1">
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
                );
              })
            )}
          </div>

          {/* 🔢 PAGINACIÓN */}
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

        {/* 🗺️ MAPA */}
        <div className="w-2/3 h-full relative">
          {selected && (
            <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-sm">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-gray-800 rounded-md">
                    <Building2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm text-gray-900">{selected.NOMBRECT}</h4>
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
                    {NIVELES[selected.NIVEL] ?? "—"}
                  </span>
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs font-medium rounded">
                    {MODALIDADES[selected.MODALIDAD] ?? "—"}
                  </span>
                </div>
              </div>
            </div>
          )}

          <MapContainer
            center={center}
            zoom={selected ? 14 : 6}
            scrollWheelZoom={true}
            className="w-full h-full rounded-tl-2xl"
          >
            <ForceResize />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {results.map((e) => {
  // 🔹 Verificar si tiene coordenadas válidas
  const coords = e.geometry?.coordinates;
  if (!coords || coords.length !== 2) {
    // Si no tiene coordenadas, no lo dibujamos en el mapa
    return null;
  }

  const [lng, lat] = coords;
  return (
    <Marker
      key={e._id}
      position={[lat, lng]}
      icon={schoolIcon}
      eventHandlers={{ click: () => setSelected(e) }}
    >
      <Popup>
        <div className="p-2">
          <b className="text-sm text-gray-900">{e.NOMBRECT}</b>
          <br />
          <span className="text-xs text-gray-600">
            {e.NOM_LOC}, {e.NOM_MUN}
          </span>
          <br />
          <div className="flex gap-1 mt-2">
            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded">
              {NIVELES[e.NIVEL] ?? "—"}
            </span>
            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded">
              {MODALIDADES[e.MODALIDAD] ?? "—"}
            </span>
          </div>
        </div>
      </Popup>
    </Marker>
  );
})}

          </MapContainer>
        </div>
      </section>
    </main>
  );
}