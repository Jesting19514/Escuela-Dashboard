"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import useSWR from "swr";
import dynamic from "next/dynamic";
import ProtectedRoute from "../../../components/ProtectedRoute";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { Plus, Save, Trash2, MapPin, Loader2, Search } from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useMap, useMapEvents } from "react-leaflet";

const fetcher = (url) => fetch(url).then((r) => r.json());

const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), { ssr: false });

const schoolIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1076/1076325.png",
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

export default function EscuelasAdminPage() {
  const [form, setForm] = useState({
    _id: null,
    nombre: "",
    razonSocial: "",
    actividad: "",
    entidad: "",
    municipio: "",
    localidad: "",
    lat: "",
    lon: "",
    cct: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [geoQuery, setGeoQuery] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [geoSuggestions, setGeoSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filtroLista, setFiltroLista] = useState("");

  const { data, isValidating, mutate } = useSWR("/api/escuelas?limit=500", fetcher);
  const escuelas = data?.results ?? [];
  const escuelasFiltradas = useMemo(() => {
    const term = filtroLista.trim().toLowerCase();
    if (!term) return escuelas;
    return escuelas.filter((e) => {
      const nombre =
        e["Nombre de la Unidad Económica"] ||
        e.NOMBRECT ||
        e["Razón social"] ||
        e.nombre ||
        "";
      const cct = e.CCT || e.CLAVE_CT || "";
      const ubicacion = `${e["Localidad"] || e.NOM_LOC || ""} ${e["Municipio"] || e.NOM_MUN || ""} ${
        e["Entidad federativa"] || e.NOM_ENT || ""
      }`.toLowerCase();
      return (
        nombre.toLowerCase().includes(term) ||
        cct.toLowerCase().includes(term) ||
        ubicacion.includes(term)
      );
    });
  }, [escuelas, filtroLista]);

  const handleCoordsChange = useCallback((lat, lon) => {
    setForm((prev) => ({
      ...prev,
      lat: lat.toFixed(6),
      lon: lon.toFixed(6),
    }));
  }, []);

  const handleGeocode = async () => {
    const raw = geoQuery.trim();
    if (!raw) return;
    setGeoLoading(true);
    setGeoError("");

    const cleanQuery = raw.replace(/\s+/g, " ").replace(/[.,]+$/g, "");
    const candidates = [cleanQuery, `${cleanQuery}, México`];

    const fetchGeocode = async (q) => {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        q
      )}&limit=1&addressdetails=1&countrycodes=mx`;
      const res = await fetch(url, {
        headers: {
          "User-Agent": "EscuelasNormal/1.0 (contact@example.com)",
          Accept: "application/json",
        },
      });
      if (!res.ok) throw new Error("No se pudo geocodificar la dirección");
      const data = await res.json();
      return data;
    };

    try {
      let result = [];
      for (const q of candidates) {
        // eslint-disable-next-line no-await-in-loop
        const data = await fetchGeocode(q);
        if (data && data.length > 0) {
          result = data;
          break;
        }
      }

      if (!result || result.length === 0) {
        setGeoError("Sin resultados, intenta ser más específico (incluye ciudad/estado).");
      } else {
        const { lat, lon, display_name } = result[0];
        setForm((prev) => ({
          ...prev,
          lat: Number(lat).toFixed(6),
          lon: Number(lon).toFixed(6),
          localidad: prev.localidad || display_name,
        }));
        setMessage("Coordenadas actualizadas desde la búsqueda.");
      }
    } catch (err) {
      console.error(err);
      setGeoError(err.message || "Error al buscar la dirección");
    } finally {
      setGeoLoading(false);
    }
  };

const EscuelaMapPicker = React.memo(function EscuelaMapPicker({ lat, lon, onChange }) {
  const mapCenter = useMemo(() => {
    if (lat && lon) return [Number(lat), Number(lon)];
    return [23.6345, -102.5528];
  }, [lat, lon]);

  const ClickHandler = () => {
    useMapEvents({
      click(e) {
        onChange(e.latlng.lat, e.latlng.lng);
      },
    });
    return null;
  };

  const RecenterOnChange = ({ lat, lon }) => {
    const map = useMap();
    useEffect(() => {
      if (lat && lon) {
        map.flyTo([Number(lat), Number(lon)], 15, { duration: 0.6 });
      }
    }, [lat, lon, map]);
    return null;
  };

  return (
    <MapContainer
      center={mapCenter}
      zoom={lat && lon ? 13 : 5}
      scrollWheelZoom
      style={{ height: "100%", width: "100%" }}
    >
      <ClickHandler />
      <RecenterOnChange lat={lat} lon={lon} />
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {lat && lon && (
        <Marker
          draggable
          eventHandlers={{
            dragend: (e) => {
              const { lat: dLat, lng: dLng } = e.target.getLatLng();
              onChange(dLat, dLng);
            },
          }}
          position={[Number(lat), Number(lon)]}
          icon={schoolIcon}
        />
      )}
    </MapContainer>
  );
});

  // Sugerencias de direcciones (typeahead)
  useEffect(() => {
    if (!geoQuery || geoQuery.length < 3) {
      setGeoSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const ctrl = new AbortController();
    const fetchSuggestions = async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          geoQuery
        )}&limit=5&addressdetails=1`;
        const res = await fetch(url, {
          headers: { "User-Agent": "EscuelasNormal/1.0", Accept: "application/json" },
          signal: ctrl.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        setGeoSuggestions(data || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Error obteniendo sugerencias:", err);
        }
      }
    };
    const t = setTimeout(fetchSuggestions, 400);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [geoQuery]);

  const handleSuggestionClick = (suggestion) => {
    const { lat, lon, display_name } = suggestion;
    setForm((prev) => ({
      ...prev,
      lat: Number(lat).toFixed(6),
      lon: Number(lon).toFixed(6),
      localidad: prev.localidad || display_name,
    }));
    setGeoSuggestions([]);
    setGeoQuery(display_name);
    setShowSuggestions(false);
    setMessage("Coordenadas actualizadas desde la sugerencia.");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm({
      _id: null,
      nombre: "",
      razonSocial: "",
      actividad: "",
      entidad: "",
      municipio: "",
      localidad: "",
      lat: "",
      lon: "",
      cct: "",
    });
    setMessage("");
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    const payload = {
      nombre: form.nombre,
      razonSocial: form.razonSocial,
      actividad: form.actividad,
      entidad: form.entidad,
      municipio: form.municipio,
      localidad: form.localidad,
      lat: form.lat ? Number(form.lat) : undefined,
      lon: form.lon ? Number(form.lon) : undefined,
      cct: form.cct,
    };
    try {
      const method = form._id ? "PUT" : "POST";
      const url = form._id ? `/api/escuelas/${form._id}` : "/api/escuelas";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Error al guardar escuela");
      }
      await mutate();
      resetForm();
      setMessage("Guardado correctamente");
    } catch (err) {
      console.error(err);
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (escuela) => {
    const nombre =
      escuela["Nombre de la Unidad Económica"] ||
      escuela.NOMBRECT ||
      escuela["Razón social"] ||
      escuela.nombre ||
      "";
    setForm({
      _id: escuela._id,
      nombre,
      razonSocial: escuela["Razón social"] || "",
      actividad: escuela["Nombre de clase de la actividad"] || "",
      entidad: escuela["Entidad federativa"] || escuela.NOM_ENT || "",
      municipio: escuela["Municipio"] || escuela.NOM_MUN || "",
      localidad: escuela["Localidad"] || escuela.NOM_LOC || "",
      lat: escuela.Latitud ?? escuela.location?.lat ?? "",
      lon: escuela.Longitud ?? escuela.location?.lon ?? "",
      cct: escuela.CCT || escuela.CLAVE_CT || "",
    });
    setMessage("");
  };

  const handleDelete = async () => {
    if (!form._id) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`/api/escuelas/${form._id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Error al eliminar escuela");
      }
      await mutate();
      resetForm();
      setMessage("Escuela eliminada");
    } catch (err) {
      console.error(err);
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute requireAdmin>
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Header title="Gestor de Escuelas" />
        <main className="flex-1 container mx-auto px-6 py-6 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Gestor de Escuelas</h1>
              <p className="text-sm text-gray-600">Administra, edita o elimina escuelas y su ubicación.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resetForm}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" /> Nuevo
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar
              </button>
              {form._id && (
                <button
                  onClick={handleDelete}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-60"
                >
                  <Trash2 className="w-4 h-4" /> Eliminar
                </button>
              )}
            </div>
          </div>

          {message && (
            <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-lg text-sm">
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-4">
              <h3 className="text-sm font-semibold text-gray-800">Datos de la escuela</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-600">Nombre de la Unidad Económica</label>
                  <input
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nombre principal"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Razón social</label>
                  <input
                    name="razonSocial"
                    value={form.razonSocial}
                    onChange={handleChange}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Razón social"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Actividad</label>
                  <input
                    name="actividad"
                    value={form.actividad}
                    onChange={handleChange}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Escuela primaria"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">CCT</label>
                  <input
                    name="cct"
                    value={form.cct}
                    onChange={handleChange}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Clave CCT"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Entidad</label>
                  <input
                    name="entidad"
                    value={form.entidad}
                    onChange={handleChange}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Estado"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Municipio</label>
                  <input
                    name="municipio"
                    value={form.municipio}
                    onChange={handleChange}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Municipio"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Localidad</label>
                  <input
                    name="localidad"
                    value={form.localidad}
                    onChange={handleChange}
                    className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Localidad"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-gray-600">Latitud</label>
                    <input
                      name="lat"
                      value={form.lat}
                      onChange={handleChange}
                      className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Ej: 23.6345"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">Longitud</label>
                    <input
                      name="lon"
                      value={form.lon}
                      onChange={handleChange}
                      className="w-full mt-1 px-3 py-2 border rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="-102.5528"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-semibold text-gray-800">Ubicación en mapa</h3>
                </div>
                <span className="text-xs text-gray-500">Click en el mapa o usa la búsqueda</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    value={geoQuery}
                    onChange={(e) => setGeoQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleGeocode()}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                    placeholder="Ej: Avenida Juárez 123, Zacatecas"
                    className="w-full pl-10 pr-3 py-2 text-sm border rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {showSuggestions && geoSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-64 overflow-y-auto">
                      {geoSuggestions.map((sug) => (
                        <button
                          key={`${sug.lat}-${sug.lon}-${sug.place_id ?? sug.display_name}`}
                          onClick={() => handleSuggestionClick(sug)}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 transition-colors"
                        >
                          {sug.display_name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={handleGeocode}
                  disabled={geoLoading}
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-60"
                >
                  {geoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Buscar
                </button>
              </div>
              {geoError && <p className="text-xs text-red-600">{geoError}</p>}
              <div className="h-64 rounded-lg overflow-hidden border border-gray-200">
                <EscuelaMapPicker lat={form.lat} lon={form.lon} onChange={handleCoordsChange} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-gray-800">Escuelas registradas</h3>
              <div className="flex items-center gap-2 flex-1 justify-end">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    value={filtroLista}
                    onChange={(e) => setFiltroLista(e.target.value)}
                    placeholder="Buscar por nombre, CCT o ubicación"
                    className="w-full pl-10 pr-3 py-2 text-sm border rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                {isValidating && (
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> Actualizando...
                  </span>
                )}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold">Nombre</th>
                    <th className="px-4 py-2 text-left font-semibold">Ubicación</th>
                    <th className="px-4 py-2 text-left font-semibold">CCT</th>
                    <th className="px-4 py-2 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {escuelasFiltradas.map((e) => {
                    const nombre =
                      e["Nombre de la Unidad Económica"] ||
                      e.NOMBRECT ||
                      e["Razón social"] ||
                      e.nombre ||
                      "Escuela";
                    const ubicacion = `${e["Localidad"] || e.NOM_LOC || ""}, ${e["Municipio"] || e.NOM_MUN || ""}, ${
                      e["Entidad federativa"] || e.NOM_ENT || ""
                    }`;
                    const cct = e.CCT || e.CLAVE_CT || "";
                    return (
                      <tr key={e._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-2 font-semibold text-gray-900">{nombre}</td>
                        <td className="px-4 py-2 text-gray-600">{ubicacion}</td>
                        <td className="px-4 py-2 text-gray-600">{cct}</td>
                        <td className="px-4 py-2 text-right">
                          <button
                            onClick={() => handleEdit(e)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {escuelasFiltradas.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                        No hay escuelas registradas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  );
}
