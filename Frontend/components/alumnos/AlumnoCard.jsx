"use client";

import { 
  User, 
  GraduationCap, 
  School, 
  Calendar, 
  Edit, 
  Trash2 
} from "lucide-react";
import ScaleIn from "../animations/ScaleIn";

const STATUS_COLORS = {
  Realizando: "bg-gradient-to-r from-blue-400 to-blue-600 shadow-blue-200",
  Terminado: "bg-gradient-to-r from-green-400 to-green-600 shadow-green-200", 
  Cancelado: "bg-gradient-to-r from-red-400 to-red-600 shadow-red-200",
};

export default function AlumnoCard({ 
  alumno, 
  index, 
  handleOpenModal, 
  setShowDeleteConfirm 
}) {
  return (
    <ScaleIn delay={index * 100} duration={600} scale={0.9}>
      <div className="group border rounded-xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl bg-white hover:border-gray-300 relative overflow-hidden">
        {/* Efecto de hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Status Dot */}
        <div className="absolute top-4 right-4 z-10">
          <div className={`relative w-5 h-5 rounded-full ${STATUS_COLORS[alumno.status]} shadow-lg animate-pulse`} 
               title={alumno.status}>
            <div className="absolute inset-0 rounded-full bg-white opacity-30 animate-ping"></div>
            <div className="absolute inset-1 rounded-full bg-white opacity-50"></div>
          </div>
        </div>

        <div className="relative z-10">
          <div className="flex items-start justify-between mb-4 pr-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gray-100 group-hover:bg-blue-100 transition-colors duration-300">
                <User className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-lg text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors duration-300">
                  {alumno.nombre}
                </h4>
                <p className="text-sm text-gray-500 font-mono">#{alumno.matricula}</p>
              </div>
            </div>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button 
                onClick={() => handleOpenModal(alumno)}
                className="p-2 hover:bg-blue-100 rounded-lg transition-all duration-200 hover:scale-110"
                title="Editar alumno"
              >
                <Edit className="w-4 h-4 text-blue-600" />
              </button>
              <button 
                onClick={() => setShowDeleteConfirm(alumno._id)}
                className="p-2 hover:bg-red-100 rounded-lg transition-all duration-200 hover:scale-110"
                title="Eliminar alumno"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <GraduationCap className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="line-clamp-1 font-medium">{alumno.carrera}</span>
            </div>
            
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <School className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="line-clamp-1">{alumno.escuelaServicio}</span>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>{new Date(alumno.fechaInicio).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Status Badge */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">Estado:</span>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                alumno.status === 'Realizando' ? 'bg-blue-100 text-blue-800' :
                alumno.status === 'Terminado' ? 'bg-green-100 text-green-800' :
                'bg-red-100 text-red-800'
              }`}>
                {alumno.status}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ScaleIn>
  );
}


