"use client";

import ProtectedRoute from "../../components/ProtectedRoute";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ProfilePage() {
  const router = useRouter();

  const [form, setForm] = useState({
    username: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [roleName, setRoleName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Cargar datos del perfil
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/profile`, {
          method: "GET",
          credentials: "include", // importante para enviar cookie "token"
        });

        if (res.status === 401) {
          router.push("/login");
          return;
        }

        const data = await res.json();

        setForm((prev) => ({
          ...prev,
          username: data.username,
          email: data.email,
        }));

        setRoleName(data.role || "");
      } catch (err) {
        console.error(err);
        setError("No se pudo cargar el perfil.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const normalizeMessage = (msg) => {
    if (!msg) return "Error desconocido";
    if (Array.isArray(msg)) return msg[0];
    return msg;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validaciones para contraseña
    if (form.newPassword || form.confirmPassword) {
      if (!form.newPassword || !form.confirmPassword) {
        setError("Debes completar ambos campos de nueva contraseña.");
        return;
      }
      if (form.newPassword !== form.confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
      }
      if (!form.currentPassword) {
        setError("Debes ingresar tu contraseña actual para cambiarla.");
        return;
      }
    }

    const body = {
      username: form.username,
      email: form.email,
    };

    if (form.newPassword) {
      body.currentPassword = form.currentPassword;
      body.newPassword = form.newPassword;
    }

    try {
      setSaving(true);
      const res = await fetch(`${API_BASE}/api/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // para enviar cookie
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(normalizeMessage(data.message));
        return;
      }

      setSuccess("Perfil actualizado correctamente.");
      setForm((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
    } catch (err) {
      console.error(err);
      setError("Ocurrió un error al guardar los cambios.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const handleChangePhoto = () => {
    console.log("Cambiar foto (aquí iría tu lógica de subir imagen)");
  };

  
  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Header title="Sistema de Gestión" />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-500">Cargando perfil...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
      <ProtectedRoute>
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/*HEADER */}
      <Header title="Editar Perfil" />

      {/* Contenido */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          {/* Título */}
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Editar perfil
            </h2>
            <p className="text-sm text-gray-500">
              Actualiza tu información personal
            </p>
          </div>

         
          {/* Mensajes */}
          {error && (
            <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-3 text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg px-3 py-2">
              {success}
            </div>
          )}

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

            {/* Rol (solo lectura) */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Rol
              </label>
              <div className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-700 flex items-center justify-between">
                <span>{roleName || "—"}</span>
                <span className="text-[11px] uppercase tracking-wide text-gray-400">
                  No editable
                </span>
              </div>
            </div>

            {/* Cambio de contraseña */}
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
                disabled={saving}
                className="px-4 py-2 text-sm rounded-lg bg-gray-900 text-white hover:bg-black disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
    </ProtectedRoute>
  );
}
