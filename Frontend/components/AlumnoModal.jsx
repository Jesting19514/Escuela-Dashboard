"use client";
import { useState, useEffect, useMemo } from "react";
import { X, User, GraduationCap, School, Calendar, FileText, Search, MapPin } from "lucide-react";
import useSWR from "swr";

const STATUS_OPTIONS = ["Realizando", "Terminado", "Cancelado"];
const CARRERA_OPTIONS = [
  "Educación Primaria",
  "Educación Preescolar",
  "Educación Especial",
  "Educación Física"
];

const fetcher = (url) => fetch(url).then((r) => r.json());

export default function AlumnoModal({ isOpen, onClose, onSave, editingAlumno = null }) {
  const [formData, setFormData] = useState({
    matricula: "",
    nombre: "",
    carrera: "",
    escuelaServicio: "",
    status: "Realizando",
    fechaInicio: "",
    fechaFin: "",
    observaciones: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showEscuelaSelector, setShowEscuelaSelector] = useState(false);
  const [escuelaSearch, setEscuelaSearch] = useState("");
  const [escuelaMatricula, setEscuelaMatricula] = useState("");
  const [escuelaEstado, setEscuelaEstado] = useState("");
  const [escuelaMunicipio, setEscuelaMunicipio] = useState("");
  const [escuelaCiudad, setEscuelaCiudad] = useState("");

  // Query para obtener escuelas
  const escuelaQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (escuelaSearch) params.set("nombre", escuelaSearch);
    if (escuelaMatricula) params.set("matricula", escuelaMatricula);
    if (escuelaEstado) params.set("estado", escuelaEstado);
    if (escuelaMunicipio) params.set("municipio", escuelaMunicipio);
    if (escuelaCiudad) params.set("ciudad", escuelaCiudad);
    return `/api/escuelas-alumnos?${params.toString()}`;
  }, [escuelaSearch, escuelaMatricula, escuelaEstado, escuelaMunicipio, escuelaCiudad]);

  // Queries para obtener listados
  const { data: estados = [] } = useSWR("/api/estados-alumnos", fetcher);

  const municipiosQuery = escuelaEstado ? `/api/municipios-alumnos?estado=${encodeURIComponent(escuelaEstado)}` : null;
  const { data: municipios = [] } = useSWR(municipiosQuery, fetcher);

  const ciudadesQuery = escuelaEstado && escuelaMunicipio
    ? `/api/ciudades-alumnos?estado=${encodeURIComponent(escuelaEstado)}&municipio=${encodeURIComponent(escuelaMunicipio)}`
    : null;
  const { data: ciudades = [] } = useSWR(ciudadesQuery, fetcher);

  const { data: escuelas = [] } = useSWR(
    showEscuelaSelector ? escuelaQuery : null,
    fetcher
  );

  useEffect(() => {
    if (editingAlumno) {
      setFormData({
        matricula: editingAlumno.matricula || "",
        nombre: editingAlumno.nombre || "",
        carrera: editingAlumno.carrera || "",
        escuelaServicio: editingAlumno.escuelaServicio || "",
        status: editingAlumno.status || "Realizando",
        fechaInicio: editingAlumno.fechaInicio ? new Date(editingAlumno.fechaInicio).toISOString().split('T')[0] : "",
        fechaFin: editingAlumno.fechaFin ? new Date(editingAlumno.fechaFin).toISOString().split('T')[0] : "",
        observaciones: editingAlumno.observaciones || ""
      });
    } else {
      setFormData({
        matricula: "",
        nombre: "",
        carrera: "",
        escuelaServicio: "",
        status: "Realizando",
        fechaInicio: new Date().toISOString().split('T')[0],
        fechaFin: "",
        observaciones: ""
      });
    }
    setErrors({});
  }, [editingAlumno, isOpen]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.matricula.trim()) {
      newErrors.matricula = "La matrícula es requerida";
    }

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es requerido";
    }

    if (!formData.carrera) {
      newErrors.carrera = "La carrera es requerida";
    }

    if (!formData.escuelaServicio.trim()) {
      newErrors.escuelaServicio = "La escuela de servicio es requerida";
    }

    if (!formData.fechaInicio) {
      newErrors.fechaInicio = "La fecha de inicio es requerida";
    }

    if (formData.status === "Terminado" && !formData.fechaFin) {
      newErrors.fechaFin = "La fecha de fin es requerida para status 'Terminado'";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const url = editingAlumno
        ? `/api/alumnos/${editingAlumno._id}`
        : "/api/alumnos";

      const method = editingAlumno ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          fechaInicio: new Date(formData.fechaInicio),
          fechaFin: formData.fechaFin ? new Date(formData.fechaFin) : null,
        }),
      });

      if (response.ok) {
        onSave();
        onClose();
        setFormData({
          matricula: "",
          nombre: "",
          carrera: "",
          escuelaServicio: "",
          status: "Realizando",
          fechaInicio: "",
          fechaFin: "",
          observaciones: ""
        });
      } else {
        const errorData = await response.json();
        setErrors({ general: errorData.message || "Error al guardar alumno" });
      }
    } catch (error) {
      console.error("Error:", error);
      setErrors({ general: "Error de conexión" });
    } finally {
      setIsLoading(false);
    }
  };

  const getEscuelaNombre = (escuela) =>
    escuela?.nombre ||
    escuela?.["Nombre de la Unidad Económica"] ||
    escuela?.NOMBRECT ||
    escuela?.["Razón social"] ||
    escuela?.cct ||
    "";

  const handleSelectEscuela = (escuela) => {
    const nombreEscuela = getEscuelaNombre(escuela);
    setFormData((prev) => ({
      ...prev,
      escuelaServicio: nombreEscuela ?? "",
    }));
    setShowEscuelaSelector(false);
  };

  const handleEstadoChange = (estado) => {
    setEscuelaEstado(estado);
    setEscuelaMunicipio("");
    setEscuelaCiudad("");
  };

  const handleMunicipioChange = (municipio) => {
    setEscuelaMunicipio(municipio);
    setEscuelaCiudad("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header minimalista */}
        <div className="bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {editingAlumno ? "Editar Alumno" : "Nuevo Alumno"}
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                {editingAlumno ? "Modifica la información del alumno" : "Registra un nuevo alumno en el sistema"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm mb-6">
              {errors.general}
            </div>
          )}

          {/* Sección de Información Personal */}
          <div className="mb-8">
            <div className="mb-4">
              <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Información Personal</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Matrícula */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Matrícula *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="matricula"
                    value={formData.matricula}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 ${errors.matricula ? "border-red-300 bg-red-50" : "border-gray-300"
                      }`}
                    placeholder="Ej: 2024001"
                  />
                  <User className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
                {errors.matricula && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.matricula}
                  </p>
                )}
              </div>

              {/* Nombre */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre Completo *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 ${errors.nombre ? "border-red-300 bg-red-50" : "border-gray-300"
                      }`}
                    placeholder="Ej: María González Pérez"
                  />
                  <User className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
                {errors.nombre && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.nombre}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sección de Información Académica */}
          <div className="mb-8">
            <div className="mb-4">
              <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Información Académica</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Carrera */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Carrera *
                </label>
                <div className="relative">
                  <select
                    name="carrera"
                    value={formData.carrera}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 ${errors.carrera ? "border-red-300 bg-red-50" : "border-gray-300"
                      }`}
                  >
                    <option value="">Seleccionar carrera</option>
                    {CARRERA_OPTIONS.map((carrera) => (
                      <option key={carrera} value={carrera}>
                        {carrera}
                      </option>
                    ))}
                  </select>
                  <GraduationCap className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                {errors.carrera && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.carrera}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sección de Práctica Profesional */}
          <div className="mb-8">
            <div className="mb-4">
              <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Práctica Profesional</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Escuela de Servicio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Escuela de Servicio *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="escuelaServicio"
                    value={formData.escuelaServicio}
                    onChange={handleChange}
                    onClick={() => setShowEscuelaSelector(true)}
                    className={`w-full px-4 py-3 border rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 cursor-pointer ${errors.escuelaServicio ? "border-red-300 bg-red-50" : "border-gray-300"
                      }`}
                    placeholder="Click para seleccionar escuela"
                    readOnly
                  />
                  <School className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
                {errors.escuelaServicio && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.escuelaServicio}
                  </p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <div className="relative">
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Sección de Fechas */}
          <div className="mb-8">
            <div className="mb-4">
              <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Fechas del Servicio</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Fecha de Inicio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha de Inicio *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    name="fechaInicio"
                    value={formData.fechaInicio}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 ${errors.fechaInicio ? "border-red-300 bg-red-50" : "border-gray-300"
                      }`}
                  />
                  <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                {errors.fechaInicio && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.fechaInicio}
                  </p>
                )}
              </div>

              {/* Fecha de Fin */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha de Fin
                  {formData.status === "Terminado" && <span className="text-red-500"> *</span>}
                </label>
                <div className="relative">
                  <input
                    type="date"
                    name="fechaFin"
                    value={formData.fechaFin}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 ${errors.fechaFin ? "border-red-300 bg-red-50" : "border-gray-300"
                      } ${formData.status === "Realizando" ? "bg-gray-100 cursor-not-allowed" : ""}`}
                    disabled={formData.status === "Realizando"}
                  />
                  <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
                {errors.fechaFin && (
                  <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                    <span>⚠️</span> {errors.fechaFin}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sección de Observaciones */}
          <div className="mb-8">
            <div className="mb-4">
              <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">Observaciones</h3>
            </div>
            <div className="relative">
              <textarea
                name="observaciones"
                value={formData.observaciones}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 transition-colors duration-200 resize-none"
                placeholder="Observaciones adicionales sobre el alumno o su Práctica Profesional..."
              />
              <FileText className="absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors duration-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-gray-800 hover:bg-gray-900 disabled:bg-gray-400 rounded-md transition-colors duration-200 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  {editingAlumno ? "Actualizando..." : "Guardando..."}
                </>
              ) : (
                editingAlumno ? "Actualizar" : "Guardar"
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Modal de Selección de Escuelas */}
      {showEscuelaSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Seleccionar Escuela</h3>
              <button
                onClick={() => setShowEscuelaSelector(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-4">
              {/* Filtros de búsqueda */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={escuelaSearch}
                    onChange={(e) => setEscuelaSearch(e.target.value)}
                    placeholder="Buscar por nombre..."
                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
                  />
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={escuelaMatricula}
                    onChange={(e) => setEscuelaMatricula(e.target.value)}
                    placeholder="Buscar por matrícula (CCT)..."
                    className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
                  />
                </div>
                <select
                  value={escuelaEstado}
                  onChange={(e) => handleEstadoChange(e.target.value)}
                  className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
                >
                  <option value="">Seleccionar Estado</option>
                  {estados.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </select>
                <select
                  value={escuelaMunicipio}
                  onChange={(e) => handleMunicipioChange(e.target.value)}
                  disabled={!escuelaEstado}
                  className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 disabled:bg-gray-100 disabled:text-gray-400"
                >
                  <option value="">Seleccionar Municipio</option>
                  {municipios.map((municipio) => (
                    <option key={municipio} value={municipio}>
                      {municipio}
                    </option>
                  ))}
                </select>
                <select
                  value={escuelaCiudad}
                  onChange={(e) => setEscuelaCiudad(e.target.value)}
                  disabled={!escuelaMunicipio}
                  className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-400 focus:border-gray-400 disabled:bg-gray-100 disabled:text-gray-400"
                >
                  <option value="">Seleccionar Ciudad</option>
                  {ciudades.map((ciudad) => (
                    <option key={ciudad} value={ciudad}>
                      {ciudad}
                    </option>
                  ))}
                </select>
              </div>

              {/* Lista de escuelas */}
              <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-md">
                {escuelas.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <School className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No se encontraron escuelas</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {escuelas.map((escuela) => {
                      const nombre = getEscuelaNombre(escuela);
                      const localidad = escuela.localidad || escuela["Localidad"] || escuela.NOM_LOC || "";
                      const municipio = escuela.municipio || escuela["Municipio"] || escuela.NOM_MUN || "";
                      const entidad = escuela.entidad || escuela["Entidad federativa"] || escuela.NOM_ENT || "";
                      const cct = escuela.cct || escuela.CCT || escuela.CLAVE_CT || "";

                      return (
                        <button
                          key={escuela._id}
                          onClick={() => handleSelectEscuela(escuela)}
                          className="w-full p-4 text-left hover:bg-gray-50 transition-colors duration-200"
                        >
                          <div className="flex items-start gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <School className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900 text-sm">
                                {nombre}
                              </h4>
                              <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {localidad}{localidad && municipio ? "," : ""} {municipio}
                                </span>
                                <span>{entidad}</span>
                                {cct && (
                                  <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-mono">
                                    CCT: {cct}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
