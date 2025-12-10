"use client";

import dynamic from "next/dynamic";
import { useRef, useState, useEffect } from "react";
import useSWR from "swr";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix de iconos por Next/Webpack
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
L.Icon.Default.mergeOptions({
  iconUrl: iconUrl?.src || iconUrl,
  shadowUrl: iconShadow?.src || iconShadow,
});

const schoolIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1076/1076325.png",
  iconSize: [26, 26],
  iconAnchor: [13, 26],
  popupAnchor: [0, -20],
});

// Importes dinámicos (react-leaflet v5)
const MapContainer = dynamic(() => import("react-leaflet").then(m => m.MapContainer), { ssr: false });
const TileLayer   = dynamic(() => import("react-leaflet").then(m => m.TileLayer),   { ssr: false });
const Marker      = dynamic(() => import("react-leaflet").then(m => m.Marker),     { ssr: false });
const Popup       = dynamic(() => import("react-leaflet").then(m => m.Popup),      { ssr: false });

const fetcher = (url) => fetch(url).then(r => r.json());
const bboxFromMap = (map) => {
  const b = map.getBounds();
  return `${b.getWest()},${b.getSouth()},${b.getEast()},${b.getNorth()}`;
};

export default function EscuelasMap() {
  const mapRef = useRef(null);
  const [bbox, setBbox] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEscuela, setSelectedEscuela] = useState(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const update = () => {
      setBbox(bboxFromMap(map));
      setIsLoading(false);
    };
    update();
    map.on("movestart", () => setIsLoading(true));
    map.on("moveend", () => {
      update();
      setIsLoading(false);
    });
    
    // Listener para el evento personalizado del popup
    const handleOpenPanel = (e) => {
      setSelectedEscuela(e.detail);
    };
    window.addEventListener('openSchoolPanel', handleOpenPanel);
    
    return () => {
      map.off("movestart");
      map.off("moveend");
      window.removeEventListener('openSchoolPanel', handleOpenPanel);
    };
  }, []);

  const url = bbox ? `/api/escuelas?bbox=${bbox}&limit=3000` : null;
  const { data, isValidating } = useSWR(url, fetcher, { revalidateOnFocus: false });
  const escuelas = data?.results ?? data?.features ?? [];

  const alumnosUrl = selectedEscuela
    ? `/api/alumnos?escuelaServicio=${encodeURIComponent(selectedEscuela.nombre)}&q=${encodeURIComponent(selectedEscuela.nombre)}&limit=100`
    : null;
  const { data: alumnosData, isValidating: loadingAlumnos } = useSWR(alumnosUrl, fetcher, { revalidateOnFocus: false });
  const alumnos = alumnosData?.results ?? [];

  const getCoords = (item) => {
    const coords = item?.geometry?.coordinates;
    if (Array.isArray(coords) && coords.length === 2) return coords;

    const loc = item?.location;
    if (loc && typeof loc.lat === "number" && typeof loc.lon === "number") {
      return [loc.lon, loc.lat];
    }
    return null;
  };

  return (
    <div className="relative h-full">
      {/* Indicador de carga - movido cuando hay panel abierto */}
      {(isLoading || isValidating) && (
        <div className={`absolute ${selectedEscuela ? 'top-4 left-1/2 -translate-x-1/2' : 'top-4 right-4'} z-[1000] bg-white shadow-xl rounded-lg px-4 py-2.5 flex items-center space-x-2 border border-gray-200 transition-all duration-300`}>
          <div className="relative w-4 h-4">
            <div className="absolute inset-0 border-2 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-2 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <span className="text-xs font-medium text-gray-700">Cargando...</span>
        </div>
      )}

      {/* Contador de escuelas */}
      <div className="absolute top-4 left-4 z-[1000] bg-white shadow-xl rounded-lg px-4 py-2.5 border border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-md p-1.5">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900">{escuelas.length.toLocaleString()}</div>
            <div className="text-xs text-gray-600 -mt-0.5">visibles</div>
          </div>
        </div>
      </div>

      {/* Controles de ayuda */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-white shadow-xl rounded-lg px-3 py-2 border border-gray-200">
        <div className="space-y-1 text-xs text-gray-600">
          <div className="flex items-center space-x-1.5">
            <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
            </svg>
            <span>Zoom: Scroll o botones</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
            </svg>
            <span>Arrastra para mover</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
            <span>Click en marcadores</span>
          </div>
        </div>
      </div>

      {/* Mapa */}
      <MapContainer 
        ref={mapRef} 
        center={[23.6345, -102.5528]} 
        zoom={5}
        style={{ height: "100%", width: "100%" }} 
        preferCanvas
        className="z-0"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        />
        {escuelas.map((f) => {
          const coords = getCoords(f);
          if (!coords) return null;

          const [lng, lat] = coords;
          const props = f.properties ?? f;
          const key = f.id || f._id || props.CLAVE_CT || props.NOMBRECT || `${lat}-${lng}`;

          const nombreUnidad =
            props["Nombre de la Unidad Económica"] ||
            props.NOMBRECT ||
            props["Razón social"] ||
            props.nombre ||
            "Escuela";

          const entidad = props.NOM_ENT || props["Entidad federativa"] || "Entidad no disponible";
          const municipio = props.NOM_MUN || props["Municipio"] || "Municipio no disponible";
          const localidad = props.NOM_LOC || props["Localidad"] || "Localidad no disponible";

          return (
            <Marker
              key={key}
              position={[lat, lng]}
              icon={schoolIcon}
            >
              <Popup>
                <div className="font-sans">
                  {/* Header con gradiente */}
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 -mx-[1px] -mt-[1px]">
                    <p className="text-[10px] uppercase tracking-wider text-blue-100 font-semibold mb-1">
                      Escuela
                    </p>
                    <h4 className="text-[15px] font-bold text-white leading-tight mb-1.5">
                      {nombreUnidad}
                    </h4>
                    <div className="flex items-center gap-1 text-xs text-blue-100">
                      <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      <span>{localidad}, {municipio}</span>
                    </div>
                    <div className="text-[11px] text-blue-200 mt-0.5">
                      {entidad}
                    </div>
                  </div>
                  
                  {/* Botón de ver detalles */}
                  <div className="px-5 py-4 bg-white -mx-[1px] -mb-[1px]">
                    <button 
                      onClick={() => {
                        setSelectedEscuela({
                          id: key,
                          nombre: (nombreUnidad || "").trim(),
                          municipio,
                          entidad,
                          localidad,
                          lat,
                          lng,
                        });
                      }}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-[13px] py-2.5 px-4 rounded-lg hover:shadow-lg hover:shadow-blue-500/40 transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                      </svg>
                      Ver alumnos registrados
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Panel de alumnos de la escuela seleccionada */}
      {selectedEscuela && (
        <div className="absolute top-4 right-4 z-[1001] w-80 max-w-full bg-gradient-to-br from-white to-gray-50 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-2xl max-h-[70vh] overflow-hidden animate-slideIn">
          {/* Header con gradiente */}
          <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4">
            <button
              onClick={() => setSelectedEscuela(null)}
              className="absolute top-3 right-3 p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-all duration-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="pr-8">
              <p className="text-[10px] uppercase tracking-wider text-blue-100 font-semibold mb-1">Escuela</p>
              <h4 className="text-base font-bold text-white leading-tight mb-1">{selectedEscuela.nombre}</h4>
              <div className="flex items-center gap-1 text-xs text-blue-100">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <span>{selectedEscuela.localidad}, {selectedEscuela.municipio}, {selectedEscuela.entidad}</span>
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="px-5 py-3 bg-white border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-700">Alumnos registrados</span>
            </div>
            {loadingAlumnos ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs text-blue-600 font-medium">Cargando...</span>
              </div>
            ) : (
              <span className="px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold rounded-full">
                {alumnos.length}
              </span>
            )}
          </div>

          {/* Lista de alumnos */}
          <div className="max-h-[50vh] overflow-y-auto">
            {alumnos.length === 0 && !loadingAlumnos ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-500 font-medium">No hay alumnos registrados</p>
                <p className="text-xs text-gray-400 mt-1">Esta escuela aún no tiene estudiantes</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {alumnos.map((alumno) => (
                  <li 
                    key={alumno._id || alumno.matricula} 
                    className="px-5 py-3.5 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-colors duration-200 group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                          {alumno.nombre}
                        </p>
                        <div className="mt-1 space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs text-gray-600">
                            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                            </svg>
                            <span className="font-medium">{alumno.matricula || "N/D"}</span>
                          </div>
                          {alumno.carrera && (
                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                              <span>{alumno.carrera}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {alumno.status && (
                        <span className="ml-2 mt-0.5 px-2.5 py-1 text-[10px] font-semibold rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 uppercase tracking-wide">
                          {alumno.status}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Estilos CSS personalizados */}
      <style jsx global>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
        
        .leaflet-popup-content-wrapper {
          border-radius: 16px !important;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04) !important;
          border: 1px solid rgba(229, 231, 235, 0.5) !important;
          padding: 0 !important;
          overflow: hidden !important;
          background: linear-gradient(to bottom right, #ffffff, #f9fafb) !important;
        }
        
        .leaflet-popup-content {
          margin: 0 !important;
          min-width: 300px !important;
          max-width: 320px !important;
        }
        
        .leaflet-popup-tip {
          box-shadow: 0 3px 14px rgba(0,0,0,0.1) !important;
          background: white !important;
        }
        
        .leaflet-popup-close-button {
          color: rgba(255, 255, 255, 0.8) !important;
          font-size: 24px !important;
          padding: 8px 12px !important;
          font-weight: 300 !important;
          transition: all 0.2s !important;
        }
        
        .leaflet-popup-close-button:hover {
          color: white !important;
          background-color: rgba(255, 255, 255, 0.2) !important;
          border-radius: 8px !important;
        }
        
        .leaflet-container {
          font-family: inherit !important;
        }
      `}</style>
    </div>
  );
}