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
    return () => {
      map.off("movestart");
      map.off("moveend");
    };
  }, []);

  const url = bbox ? `${process.env.NEXT_PUBLIC_API_URL}/api/escuelas?bbox=${bbox}&limit=3000` : null;
  const { data, isValidating } = useSWR(url, fetcher, { revalidateOnFocus: false });
  const features = data?.features ?? [];

  return (
    <div className="relative h-full">
      {/* Indicador de carga */}
      {(isLoading || isValidating) && (
        <div className="absolute top-4 right-4 z-[1000] bg-white shadow-xl rounded-lg px-4 py-2.5 flex items-center space-x-2 border border-gray-200">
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
            <div className="text-lg font-bold text-gray-900">{features.length.toLocaleString()}</div>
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
        {features.map((f) => {
          const [lng, lat] = f.geometry.coordinates;
          return (
            <Marker key={f.id} position={[lat, lng]}>
              <Popup className="custom-popup" maxWidth={320}>
                <div className="p-2">
                  <h3 className="font-bold text-base text-gray-900 mb-2 border-b border-gray-200 pb-2">
                    {f.properties.NOMBRECT || "Escuela"}
                  </h3>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-start space-x-2">
                      <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      <span className="text-gray-700">
                        <strong className="text-gray-900">Clave:</strong> {f.properties.CLAVE_CT}
                      </span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="text-gray-700">
                        {f.properties.NOM_LOC}
                      </span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                      <span className="text-gray-700">
                        {f.properties.NOM_MUN}, {f.properties.NOM_ENT}
                      </span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Estilos CSS personalizados */}
      <style jsx global>{`
        .leaflet-popup-content-wrapper {
          border-radius: 12px !important;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04) !important;
          border: 1px solid #e5e7eb !important;
          padding: 0 !important;
          overflow: hidden !important;
        }
        
        .leaflet-popup-content {
          margin: 0 !important;
          min-width: 280px !important;
        }
        
        .leaflet-popup-tip {
          box-shadow: 0 3px 14px rgba(0,0,0,0.1) !important;
          border: 1px solid #e5e7eb !important;
        }
        
        .leaflet-container {
          font-family: inherit !important;
        }
      `}</style>
    </div>
  );
}