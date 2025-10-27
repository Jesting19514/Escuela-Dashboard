"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { Building2, Globe, X } from "lucide-react";
import FadeIn from "../animations/FadeIn";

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

export default function MapContainer({ 
  center, 
  zoom, 
  results, 
  selected, 
  setSelected 
}) {
  // Ícono para las escuelas
  const schoolIcon = new L.Icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/1076/1076325.png",
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -20],
  });

  return (
    <div className="w-full h-full relative">
      {selected && (
        <FadeIn delay={0} duration={600}>
          <div className="absolute top-4 left-4 z-[1000] bg-white rounded-xl shadow-2xl border border-gray-200 p-6 max-w-sm">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-600 rounded-lg">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-gray-900">{selected.NOMBRECT}</h4>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <Globe className="w-3 h-3" />
                    {selected.NOM_LOC}, {selected.NOM_MUN}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 hover:scale-110"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-3 border-t border-gray-100 pt-4">
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  {NIVELES[selected.NIVEL] ?? "—"}
                </span>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                  {MODALIDADES[selected.MODALIDAD] ?? "—"}
                </span>
              </div>
            </div>
          </div>
        </FadeIn>
      )}

      {/* El mapa se renderizará aquí por el componente padre */}
    </div>
  );
}


