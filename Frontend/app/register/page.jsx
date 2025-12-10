"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { UserPlus, Users, Edit2, Trash2, Loader2 } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import ProtectedRoute from "../../components/ProtectedRoute";

const fetcher = (url) => fetch(url, { credentials: "include" }).then((r) => r.json());

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const { data, isValidating, mutate } = useSWR("/api/users", fetcher, { revalidateOnFocus: false });
  const users = data?.results ?? [];

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;
    return users.filter((u) => {
      const role = u.role || "";
      return (
        u.username?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        role.toLowerCase().includes(term)
      );
    });
  }, [users, search]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const normalizeMessage = (msg) => {
    if (!msg) return "Error desconocido";
    if (Array.isArray(msg)) return msg[0];
    return msg;
  };

  const resetForm = () => {
    setForm({
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "user",
    });
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (editingId) {
      if (form.password || form.confirmPassword) {
        if (form.password !== form.confirmPassword) {
          setError("Las contraseñas no coinciden.");
          return;
        }
      }
    } else {
      if (!form.password || !form.confirmPassword) {
        setError("Debes llenar ambos campos de contraseña.");
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError("Las contraseñas no coinciden.");
        return;
      }
    }

    try {
      setLoading(true);
      const payload = {
        username: form.username,
        email: form.email,
      };
      if (form.password) payload.password = form.password;
      if (form.role) payload.role = form.role;

      const url = editingId ? `/api/users/${editingId}` : "/api/users";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(normalizeMessage(data.message));
        return;
      }

      setSuccess(editingId ? "Usuario actualizado." : "Usuario creado correctamente.");
      await mutate();
      resetForm();
    } catch (err) {
      console.error(err);
      setError("Ocurrió un error al guardar el usuario.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    const roleValue = user.role || user.roleId || "user";
    setEditingId(user._id);
    setForm({
      username: user.username || "",
      email: user.email || "",
      password: "",
      confirmPassword: "",
      role: roleValue,
    });
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id) => {
    setError("");
    setSuccess("");
    try {
      setLoading(true);
      const res = await fetch(`/api/users/${id}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (!res.ok) {
        setError(normalizeMessage(data.message));
        return;
      }
      setSuccess("Usuario eliminado.");
      await mutate();
      if (editingId === id) resetForm();
    } catch (err) {
      console.error(err);
      setError("Error al eliminar usuario.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requireAdmin>
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Header title="Gestión de Usuarios" />

        <main className="flex-1 container mx-auto px-6 py-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Formulario */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-gray-700" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {editingId ? "Editar usuario" : "Registrar usuario"}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {editingId
                      ? "Actualiza datos, rol o contraseña (opcional)."
                      : "Crea una nueva cuenta en el sistema."}
                  </p>
                </div>
              </div>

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

              <form onSubmit={handleSubmit} className="space-y-4">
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
                    required
                  />
                </div>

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
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Contraseña {editingId && <span className="text-gray-400">(opcional)</span>}
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Confirmar contraseña {editingId && <span className="text-gray-400">(opcional)</span>}
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Rol</label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                  >
                    <option value="user">Usuario</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm rounded-lg bg-gray-900 text-white hover:bg-black disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? "Guardando..." : editingId ? "Actualizar usuario" : "Crear usuario"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-3 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <p className="mt-4 text-xs text-center text-gray-500">
                <button
                  type="button"
                  onClick={() => router.push("/home")}
                  className="text-gray-800 font-medium hover:underline"
                >
                  Volver a la página principal
                </button>
              </p>
            </div>

            {/* Gestor de usuarios */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Usuarios registrados</h3>
                    <p className="text-sm text-gray-500">Editar, eliminar o buscar usuarios existentes.</p>
                  </div>
                  <div className="relative w-56">
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar usuario o rol"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 focus:border-gray-800"
                    />
                  </div>
                </div>
              </div>
              {isValidating && (
                <div className="text-xs text-gray-500 flex items-center gap-1 mb-2">
                  <Loader2 className="w-3 h-3 animate-spin" /> Actualizando...
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold">Usuario</th>
                      <th className="px-4 py-2 text-left font-semibold">Correo</th>
                      <th className="px-4 py-2 text-left font-semibold">Rol</th>
                      <th className="px-4 py-2 text-right font-semibold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((u) => {
                      const roleLabel = u.role || u.roleId || "N/D";
                      const roleLower = (roleLabel || "").toString().toLowerCase();
                      return (
                        <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-2 text-gray-900 font-semibold">{u.username}</td>
                          <td className="px-4 py-2 text-gray-600">{u.email}</td>
                          <td className="px-4 py-2">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                roleLower === "admin"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {roleLabel}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-right flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEdit(u)}
                              className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm"
                            >
                              <Edit2 className="w-4 h-4" /> Editar
                            </button>
                            <button
                              onClick={() => handleDelete(u._id)}
                              disabled={loading}
                              className="text-red-600 hover:text-red-800 flex items-center gap-1 text-sm disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" /> Eliminar
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                          No hay usuarios.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </ProtectedRoute>
  );
}
