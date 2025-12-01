"use client";

import { useState } from "react";
import { User } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function ProfilePage() {
  // Estos valores vendrían de tu backend / contexto
  const [form, setForm] = useState({
    username: "John Doe",
    email: "john@example.com",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Ejemplo de rol resuelto desde el ObjectId (solo display)
  const userRoleName = "Administrador"; // p. ej. "Docente", "Administrador", etc.

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Aquí haces tu llamada al backend para actualizar
    // fetch("http://localhost:4000/api/profile", { ... })
    console.log("Datos a enviar:", form);
  };

  const handleCancel = () => {
    // Aquí podrías volver a los valores originales o navegar
    console.log("Cancelado");
  };


    return (
            <div className="flex flex-col min-h-screen bg-gray-50">
                  {/* 🔹 HEADER */}
            <Header title="Sistema de Gestión" />
            

        {/* Formulario */}
                
                <div className=" bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        {/* Título */}
            
            <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Editar perfil</h2>
            <p className="text-sm text-gray-500">
                Actualiza tu información personal
            </p>
            </div>

            {/* Avatar */}
            <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 rounded-full border border-gray-300 flex items-center justify-center bg-gray-100">
                <User className="w-8 h-8 text-gray-400" />
            </div>
            
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                Nombre de usuario
                </label>
                <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                placeholder="Nombre de usuario"
                />
            </div>

            {/* Email */}
            <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                Correo electrónico
                </label>
                <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                placeholder="correo@ejemplo.com"
                />
            </div>

            {/* Rol (no editable) */}
            <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                Rol
                </label>
                <div className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-700 flex items-center justify-between">
                <span>{userRoleName}</span>
                <span className="text-[11px] uppercase tracking-wide text-gray-400">
                    No editable
                </span>
                </div>
            </div>

            {/* Contraseña actual */}
            <div className="pt-2">
                <p className="text-xs font-semibold text-gray-700 mb-2">
                Cambiar contraseña
                </p>

                <label className="block text-xs font-medium text-gray-600 mb-1">
                Contraseña actual
                </label>
                <input
                type="password"
                name="currentPassword"
                value={form.currentPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                />
            </div>

            {/* Nueva contraseña */}
            <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                Nueva contraseña
                </label>
                <input
                type="password"
                name="newPassword"
                value={form.newPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                />
            </div>

            {/* Confirmar contraseña */}
            <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                Confirmar nueva contraseña
                </label>
                <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                />
            </div>

            {/* Botones */}
            <div className="flex items-center justify-end gap-3 pt-4">
                <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
                >
                Cancelar
                </button>
                <button
                type="submit"
                className="px-4 py-2 text-sm rounded-lg bg-gray-900 text-white hover:bg-black"
                >
                Guardar cambios
                </button>
            </div>
            </form>
        </div>
            
        
            
                  {/* 🔹 FOOTER */}
                  <Footer/>
                </div>
      
    
  );
}
