"use client";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";

const images = [
  "Login/login-bg.jpg",
  "Login/login-bg-2.jpg",
  "Login/login-bg-3.jpg",
  "Login/login-bg-4.jpg",
];

export default function ImageSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAbout, setShowAbout] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Imágenes */}
      {images.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 transform ${index === currentIndex
              ? "opacity-100 scale-100"
              : "opacity-0 scale-105"
            }`}
          style={{
            backgroundImage: `url('${image}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            transition: "opacity 1s ease, transform 1s ease",
          }}
        />
      ))}

      {/* Indicadores (progreso) */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3">
        {images.map((_, index) => (
          <div key={index} className="w-6 h-1 bg-white/50 rounded-full overflow-hidden">
            <div
              className={`h-1 bg-white transition-all`}
              style={{
                width: index === currentIndex ? "100%" : "0%",
                transitionDuration: index === currentIndex ? "5s" : "0s",
              }}
            />
          </div>
        ))}
      </div>

      {/* Botón de About */}
      <button
        onClick={() => setShowAbout((prev) => !prev)}
        className="absolute bottom-4 right-4 bg-white/30 hover:bg-white/50 backdrop-blur-md p-3 rounded-full shadow-lg transition-all hover:scale-110"
        aria-label="About"
      >
        <Info className="w-4 h-4 text-gray-900" />
      </button>

      {/* Popup About */}
      {showAbout && (
        <div className="absolute bottom-16 right-4 w-48 bg-white/95 backdrop-blur-md rounded-lg shadow-lg p-2 text-gray-900 transition-transform animate-slide-up">
          {/* Imagen */}
          <img
            src="/Login/IndieCodeLogo.png" 
            alt="About"
            className="w-16 h-16 object-cover rounded-t-lg mb-2 mx-auto"
          />

          {/* Título */}
          <h3 className="font-bold text-sm mb-1 text-center">Sobre el proyecto</h3>

          {/* Descripción */}
          <p className="text-xs text-center">
            Sistema Desarrollado por "IndieCode Software Solucion"
          </p>
        </div>
      )}
    </div>
  );
}
