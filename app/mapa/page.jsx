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
} from "lucide-react";
import L from "leaflet";
import { useMap } from "react-leaflet";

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
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -25],
});

export default function Page() {
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [nivel, setNivel] = useState("");
  const [modalidad, setModalidad] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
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

  return (
    <main className="flex flex-col h-screen bg-gray-50">
      {/* 🔹 HEADER */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-full px-6 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-lg shadow">
              <School className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-800">Mapa Escolar</span>
          </div>

          <div className="flex space-x-2">
            {["Inicio", "Estadísticas", "Reportes", "Ayuda"].map((b) => (
              <button
                key={b}
                className="px-4 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-blue-100 hover:text-blue-700 rounded-md transition"
              >
                {b}
              </button>
            ))}
          </div>

          <div className="bg-blue-50 p-2 rounded-full border border-blue-200">
            <User className="w-5 h-5 text-blue-700" />
          </div>
        </div>
      </header>

      {/* 🔹 FILTROS */}
      <section className="bg-white border-b border-gray-200 px-6 py-3 flex flex-wrap gap-3">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar escuela..."
          className="px-3 py-2 text-sm border border-gray-300 rounded-md w-44 focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-300 rounded-md"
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
          className="px-3 py-2 text-sm border border-gray-300 rounded-md disabled:bg-gray-100 disabled:text-gray-400"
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
          className="px-3 py-2 text-sm border border-gray-300 rounded-md"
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
          className="px-3 py-2 text-sm border border-gray-300 rounded-md"
        >
          <option value="">Modalidad</option>
          {Object.entries(MODALIDADES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </section>

      {/* 🔹 CONTENIDO PRINCIPAL */}
      <section className="flex flex-1 overflow-hidden">
        {/* 📋 PANEL IZQUIERDO (scroll propio) */}
        <div className="w-1/3 border-r border-gray-200 bg-white flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-10 text-gray-500">
                <Loader2 className="w-5 h-5 animate-spin mr-2" /> Cargando escuelas...
              </div>
            ) : (
              results.map((e) => {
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
                    className={`border rounded-lg p-3 hover:shadow-md cursor-pointer transition ${
                      selected?._id === e._id
                        ? "border-blue-400 bg-blue-50"
                        : "border-gray-200"
                    }`}
                  >
                    <h3 className="font-semibold text-sm text-gray-900 mb-1 flex items-center gap-1">
                      <School className="w-4 h-4 text-blue-600" /> {e.NOMBRECT}
                    </h3>
                    <p className="flex items-center gap-1 text-xs text-gray-600">
                      <MapPin className="w-3.5 h-3.5 text-gray-500" /> {e.NOM_LOC},{" "}
                      {e.NOM_MUN}, {e.NOM_ENT}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-gray-600">
                      <Layers className="w-3.5 h-3.5 text-gray-500" /> Nivel:{" "}
                      {NIVELES[e.NIVEL] ?? "—"} | Modalidad:{" "}
                      {MODALIDADES[e.MODALIDAD] ?? "—"}
                    </p>
                    {direccion && (
                      <p className="flex items-center gap-1 text-xs text-gray-600">
                        <Home className="w-3.5 h-3.5 text-gray-500" /> {direccion}
                      </p>
                    )}
                    {referencias && (
                      <p className="flex items-center gap-1 text-xs text-gray-500">
                        <Navigation className="w-3.5 h-3.5 text-gray-500" /> Entre:{" "}
                        {referencias}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 🗺️ MAPA */}
        <div className="w-2/3 h-full">
          <MapContainer
            center={center}
            zoom={selected ? 14 : 6}
            scrollWheelZoom={true}
            className="w-full h-full"
          >
            <ForceResize />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {results
              .filter((e) => e.geometry?.coordinates)
              .map((e) => {
                const [lng, lat] = e.geometry.coordinates;
                return (
                  <Marker
                    key={e._id}
                    position={[lat, lng]}
                    icon={schoolIcon}
                    eventHandlers={{
                      click: () => setSelected(e),
                    }}
                  >
                    <Popup>
                      <b>{e.NOMBRECT}</b>
                      <br />
                      {e.NOM_LOC}, {e.NOM_MUN}
                      <br />
                      Nivel: {NIVELES[e.NIVEL] ?? "—"}
                      <br />
                      Modalidad: {MODALIDADES[e.MODALIDAD] ?? "—"}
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
