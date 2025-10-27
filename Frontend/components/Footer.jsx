"use client";

import { Heart, Mail, Phone, MapPin, ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white border-t border-gray-700">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* 🔹 Información de la Escuela */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-lg font-semibold mb-4 text-white">
              Benemérita Escuela Normal Manuel Ávila Camacho
            </h3>
            <p className="text-gray-300 text-sm mb-4 leading-relaxed">
              Institución educativa comprometida con la formación de docentes de calidad 
              para el estado de Zacatecas y el país.
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Heart className="w-4 h-4 text-red-400" />
              <span>Formando educadores desde 1950</span>
            </div>
          </div>

          {/* 🔹 Contacto */}
          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Contacto</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span>contacto@normalzacatecas.edu.mx</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-300">
                <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span>(492) 922-1234</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-gray-300">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                <span>
                  Av. Universidad 1000<br />
                  Col. Centro, Zacatecas, Zac.
                </span>
              </div>
            </div>
          </div>

          {/* 🔹 Enlaces */}
          <div>
            <h4 className="text-md font-semibold mb-4 text-white">Enlaces</h4>
            <div className="space-y-2">
              <a 
                href="#" 
                className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors duration-200"
              >
                <ExternalLink className="w-3 h-3" />
                Sitio Web Oficial
              </a>
              <a 
                href="#" 
                className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors duration-200"
              >
                <ExternalLink className="w-3 h-3" />
                SEP
              </a>
              <a 
                href="#" 
                className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors duration-200"
              >
                <ExternalLink className="w-3 h-3" />
                Gobierno de Zacatecas
              </a>
            </div>
          </div>
        </div>

        {/* 🔹 Línea divisoria y copyright */}
        <div className="border-t border-gray-700 mt-8 pt-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-gray-400">
              © 2024 Benemérita Escuela Normal Manuel Ávila Camacho. Todos los derechos reservados.
            </div>
            <div className="text-sm text-gray-400">
              Sistema de Gestión de Alumnos v1.0
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

