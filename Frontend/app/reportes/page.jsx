"use client";
import ProtectedRoute from "../../components/ProtectedRoute";
import { useState, useRef } from "react";
import useSWR from "swr";
import {
  FileText,
  Download,
  Search,
  School,
  User,
  Printer,
  CheckSquare,
  Square,
} from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import PermisoTemplate from "../../components/reportes/PermisoTemplate";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { useReactToPrint } from "react-to-print";

const fetcher = (url) => fetch(url).then((r) => r.json());

export default function ReportesPage() {
  const [selectedAlumnos, setSelectedAlumnos] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [carreraFilter, setCarreraFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [previewAlumno, setPreviewAlumno] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const printRef = useRef();
  const singlePrintRef = useRef();

  // Fetch de alumnos
  const query = `/api/alumnos?limit=1000${statusFilter ? `&status=${statusFilter}` : ""}${carreraFilter ? `&carrera=${carreraFilter}` : ""}${searchTerm ? `&q=${searchTerm}` : ""}`;
  const { data, isLoading } = useSWR(query, fetcher);
  const alumnos = data?.results || [];

  // Toggle selección de alumno
  const toggleAlumno = (alumnoId) => {
    setSelectedAlumnos((prev) =>
      prev.includes(alumnoId)
        ? prev.filter((id) => id !== alumnoId)
        : [...prev, alumnoId]
    );
  };

  // Seleccionar todos
  const selectAll = () => {
    setSelectedAlumnos(alumnos.map((a) => a._id));
  };

  // Deseleccionar todos
  const deselectAll = () => {
    setSelectedAlumnos([]);
  };

  // Generar PDF individual
  const generateSinglePDF = async (alumno) => {
    setIsGenerating(true);
    try {
      const element = document.getElementById(`permiso-${alumno._id}`);
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "letter",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Autorizacion_${alumno.nombre.replace(/\s+/g, "_")}.pdf`);
    } catch (error) {
      console.error("Error generando PDF:", error);
      alert("Error al generar el PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  // Generar PDF múltiple
  const generateMultiplePDF = async () => {
    if (selectedAlumnos.length === 0) {
      alert("Selecciona al menos un alumno");
      return;
    }

    setIsGenerating(true);
    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "letter",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < selectedAlumnos.length; i++) {
        const alumnoId = selectedAlumnos[i];
        const element = document.getElementById(`permiso-${alumnoId}`);
        if (!element) continue;

        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });

        const imgData = canvas.toDataURL("image/png");

        if (i > 0) {
          pdf.addPage();
        }

        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      }

      pdf.save(`Autorizaciones_Residencia_${new Date().toISOString().split("T")[0]}.pdf`);
    } catch (error) {
      console.error("Error generando PDF:", error);
      alert("Error al generar el PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  // Función de impresión individual
  const handlePrintSingle = useReactToPrint({
    content: () => singlePrintRef.current,
    documentTitle: `Autorizacion_${previewAlumno?.nombre.replace(/\s+/g, "_") || "Alumno"}`,
    pageStyle: `
      @page {
        size: letter;
        margin: 0;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
        }
      }
    `,
  });

  // Función de impresión múltiple
  const handlePrintMultiple = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `Autorizaciones_Residencia_${new Date().toISOString().split("T")[0]}`,
    pageStyle: `
      @page {
        size: letter;
        margin: 0;
      }
      @media print {
        body {
          margin: 0;
          padding: 0;
        }
        .print-page-break {
          page-break-after: always;
        }
      }
    `,
  });

  const alumnosSeleccionados = alumnos.filter((a) =>
    selectedAlumnos.includes(a._id)
  );

  return (
    <ProtectedRoute>
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header title="Generador de Autorizaciones" />

      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Sistema de Reportes
            </h1>
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Alumnos</p>
                  <p className="text-2xl font-bold text-gray-900">{alumnos.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <CheckSquare className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-sm text-gray-600">Seleccionados</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedAlumnos.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <School className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-sm text-gray-600">Filtro Activo</p>
                  <p className="text-lg font-semibold text-gray-900">{statusFilter || "Todos"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex flex-col lg:flex-row gap-4 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar alumno..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <select
                value={carreraFilter}
                onChange={(e) => setCarreraFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Todas las carreras</option>
                <option value="Educación Primaria">Educación Primaria</option>
                <option value="Educación Preescolar">Educación Preescolar</option>
                <option value="Educación Especial">Educación Especial</option>
                <option value="Educación Física">Educación Física</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Todos los estados</option>
                <option value="Realizando">Realizando</option>
                <option value="Terminado">Terminado</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-200">
              <button
                onClick={selectAll}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium"
              >
                Seleccionar todos
              </button>
              <button
                onClick={deselectAll}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium"
              >
                Deseleccionar todos
              </button>
              <div className="ml-auto flex items-center gap-3">
                <button
                  onClick={handlePrintMultiple}
                  disabled={selectedAlumnos.length === 0}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
                    selectedAlumnos.length === 0
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-white hover:bg-gray-50 text-gray-900 border border-gray-300"
                  }`}
                >
                  <Printer className="w-4 h-4" />
                  Imprimir ({selectedAlumnos.length})
                </button>
                <button
                  onClick={generateMultiplePDF}
                  disabled={selectedAlumnos.length === 0 || isGenerating}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
                    selectedAlumnos.length === 0 || isGenerating
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  <Download className="w-4 h-4" />
                  {isGenerating ? "Generando..." : `Descargar PDF (${selectedAlumnos.length})`}
                </button>
              </div>
            </div>
          </div>

          {/* Lista de Alumnos */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-3 border-b border-gray-200">
              Lista de Alumnos
            </h2>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full border-4 border-gray-200 border-t-blue-600 h-12 w-12"></div>
                <p className="mt-4 text-gray-600">Cargando alumnos...</p>
              </div>
            ) : alumnos.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No se encontraron alumnos</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {alumnos.map((alumno) => (
                  <div
                    key={alumno._id}
                    className={`border rounded-lg p-4 ${
                      selectedAlumnos.includes(alumno._id)
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <input
                        type="checkbox"
                        checked={selectedAlumnos.includes(alumno._id)}
                        onChange={() => toggleAlumno(alumno._id)}
                        className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-1 focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {alumno.nombre}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Matrícula: {alumno.matricula}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              alumno.status === "Realizando"
                                ? "bg-blue-100 text-blue-800"
                                : alumno.status === "Terminado"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {alumno.status}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">Carrera:</span> {alumno.carrera}
                          </div>
                          <div>
                            <span className="font-medium">Inicio:</span>{" "}
                            {new Date(alumno.fechaInicio).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="mt-1 text-sm text-gray-600">
                          <span className="font-medium">Escuela:</span> {alumno.escuelaServicio}
                        </div>
                      </div>
                      <button
                        onClick={() => setPreviewAlumno(alumno)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
                      >
                        Ver
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Permisos ocultos para generación de PDF */}
        <div className="hidden">
          {alumnosSeleccionados.map((alumno) => (
            <PermisoTemplate key={alumno._id} alumno={alumno} />
          ))}
        </div>

        {/* Permisos para impresión múltiple */}
        <div className="hidden print:block">
          <div ref={printRef}>
            {alumnosSeleccionados.map((alumno, index) => (
              <div key={alumno._id} className={index < alumnosSeleccionados.length - 1 ? "print-page-break" : ""}>
                <PermisoTemplate alumno={alumno} />
              </div>
            ))}
          </div>
        </div>

        {/* Modal de Vista Previa */}
        {previewAlumno && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Vista Previa - {previewAlumno.nombre}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrintSingle}
                    className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-900 rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    Imprimir
                  </button>
                  <button
                    onClick={() => generateSinglePDF(previewAlumno)}
                    disabled={isGenerating}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    {isGenerating ? "Generando..." : "Descargar"}
                  </button>
                  <button
                    onClick={() => setPreviewAlumno(null)}
                    className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-900 rounded-lg text-sm font-medium"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
              <div className="p-6">
                <div ref={singlePrintRef}>
                  <PermisoTemplate alumno={previewAlumno} />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
    </ProtectedRoute>
  );
}

