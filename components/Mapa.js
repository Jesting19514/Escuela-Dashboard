"use client"; // Indica que este componente se ejecuta en el cliente (necesario en Next.js cuando usamos APIs del navegador)

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css"; // Estilos base de Leaflet
import "leaflet.markercluster/dist/MarkerCluster.css"; // Estilos de los clústeres
import "leaflet.markercluster/dist/MarkerCluster.Default.css"; // Estilos de los clústeres (tema por defecto)
import "leaflet.markercluster"; // Plugin para agrupar marcadores automáticamente

export default function Mapa({ selectedEscuela }) {
  // Referencia al mapa Leaflet
  const mapRef = useRef(null);

  // Referencia al grupo de marcadores con clústeres
  const markersLayerRef = useRef(L.markerClusterGroup());

  // Configuración de iconos personalizados para los marcadores
  delete L.Icon.Default.prototype._getIconUrl; // Elimina la configuración por defecto
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "/marker-icon.png", // Ícono para pantallas Retina
    iconUrl: "/marker-icon.png",       // Ícono normal
    shadowUrl: "/marker-shadow.png",   // Sombra del marcador
  });

  // Función para cargar escuelas dentro de los límites visibles del mapa
  const loadEscuelas = async () => {
    if (!mapRef.current) return; // Si no hay mapa aún, no hace nada

    // Obtiene los límites actuales del mapa (sur-oeste y norte-este)
    const bounds = mapRef.current.getBounds();
    const { _southWest, _northEast } = bounds;

    // Construye parámetros para la API en base a los límites del mapa
    const params = new URLSearchParams({
      latMin: _southWest.lat,
      latMax: _northEast.lat,
      lonMin: _southWest.lng,
      lonMax: _northEast.lng,
    });

    try {
      // Llama a la API de escuelas con los parámetros calculados
      const res = await fetch(`/api/escuelas?${params.toString()}`);
      const data = await res.json();

      // Limpia los marcadores anteriores antes de agregar los nuevos
      markersLayerRef.current.clearLayers();

      // Recorre las escuelas recibidas y crea marcadores si tienen coordenadas
      data.forEach((e) => {
        if (e.location?.lat && e.location?.lon) {
          const marker = L.marker([e.location.lat, e.location.lon])
            .bindPopup(
              `<b>${e.NOMBRECT}</b><br/>${e.NOM_MUN}, ${e.NOM_ENT}<br/>Lat: ${e.location.lat}, Lon: ${e.location.lon}`
            );
          markersLayerRef.current.addLayer(marker); // Agrega el marcador al clúster
        }
      });
    } catch (err) {
      console.error("Error cargando escuelas:", err); // Manejo de error
    }
  };

  // Cuando cambia la escuela seleccionada desde fuera (ej. lista), mueve el mapa hacia ella
  useEffect(() => {
    if (selectedEscuela?.location?.lat && selectedEscuela?.location?.lon && mapRef.current) {
      const { lat, lon } = selectedEscuela.location;
      mapRef.current.flyTo([lat, lon], 16, { duration: 1.5 }); // FlyTo = animación de zoom y movimiento
    }
  }, [selectedEscuela]);

  // Inicialización del mapa al cargar el componente
  useEffect(() => {
    if (!mapRef.current) {
      // Crea el mapa dentro del div con id "map", centrado en México
      mapRef.current = L.map("map").setView([23.6345, -102.5528], 6);

      // Agrega la capa base de OpenStreetMap
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(mapRef.current);

      // Agrega el grupo de clústeres de marcadores al mapa
      markersLayerRef.current.addTo(mapRef.current);

      // Carga las primeras escuelas
      loadEscuelas();

      // Cada vez que el mapa se mueva o haga zoom, recarga las escuelas visibles
      mapRef.current.on("moveend", () => loadEscuelas());
    }
  }, []);

  // Contenedor del mapa (ajustado a 80% del alto de la pantalla y 100% del ancho)
  return <div id="map" style={{ height: "80vh", width: "100%" }}></div>;
}
