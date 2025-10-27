"use client";

export default function PermisoTemplate({ alumno }) {
  const fechaInicio = new Date(alumno.fechaInicio);
  const fechaFin = alumno.fechaFin ? new Date(alumno.fechaFin) : null;
  
  // Calcular duración en meses
  const calcularDuracion = () => {
    if (!fechaFin) {
      const hoy = new Date();
      const diffTime = Math.abs(hoy - fechaInicio);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const meses = Math.floor(diffDays / 30);
      return `${meses} meses (en curso)`;
    }
    const diffTime = Math.abs(fechaFin - fechaInicio);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const meses = Math.floor(diffDays / 30);
    return `${meses} meses`;
  };

  const duracion = calcularDuracion();
  const fechaActual = new Date().toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      id={`permiso-${alumno._id}`}
      className="w-[816px] h-[1056px] bg-white p-16 relative"
      style={{
        fontFamily: "Times New Roman, serif",
        fontSize: "12pt",
        lineHeight: "1.5",
      }}
    >
      {/* Encabezado */}
      <div className="text-center mb-12 pb-6 border-b-2 border-black">
        <h1 className="text-xl font-bold text-black mb-2 uppercase tracking-wide">
          ESCUELA NORMAL BENEMÉRITA Y CENTENARIA
        </h1>
        <h2 className="text-lg font-bold text-black mb-2 uppercase">
          Manuel Ávila Camacho
        </h2>
        <p className="text-sm text-black uppercase tracking-wide">
          Coordinación de Residencias Profesionales
        </p>
      </div>

      {/* Título del documento */}
      <div className="text-center mb-10">
        <h3 className="text-2xl font-bold text-black uppercase tracking-wide border-b-2 border-black inline-block pb-2 px-4">
          AUTORIZACIÓN DE RESIDENCIA PROFESIONAL
        </h3>
        <p className="text-xs text-black mt-3">
          Folio: {alumno.matricula}-{new Date().getFullYear()}
        </p>
      </div>

      {/* Texto introductorio */}
      <div className="mb-8">
        <p className="text-black text-justify leading-loose mb-4">
          Por medio del presente documento, la <strong>Escuela Normal Benemérita y Centenaria "Manuel Ávila Camacho"</strong> certifica
          y autoriza que el(la) estudiante que se menciona a continuación ha sido asignado(a) para realizar su 
          <strong> Residencia Profesional</strong> en la institución educativa que se indica, bajo los términos y condiciones 
          establecidos por esta institución formadora de docentes.
        </p>
      </div>

      {/* Datos del Alumno */}
      <div className="mb-8">
        <h4 className="font-bold text-base text-black uppercase border-b-2 border-black pb-2 mb-4">
          I. Datos del Estudiante
        </h4>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-gray-400">
              <td className="py-3 font-bold text-black w-1/3">Nombre Completo:</td>
              <td className="py-3 text-black">{alumno.nombre}</td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="py-3 font-bold text-black">Matrícula:</td>
              <td className="py-3 text-black">{alumno.matricula}</td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="py-3 font-bold text-black">Programa Educativo:</td>
              <td className="py-3 text-black">{alumno.carrera}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Datos de la Residencia */}
      <div className="mb-8">
        <h4 className="font-bold text-base text-black uppercase border-b-2 border-black pb-2 mb-4">
          II. Datos de la Residencia Profesional
        </h4>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-gray-400">
              <td className="py-3 font-bold text-black w-1/3">Institución Asignada:</td>
              <td className="py-3 text-black">{alumno.escuelaServicio}</td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="py-3 font-bold text-black">Fecha de Inicio:</td>
              <td className="py-3 text-black">
                {fechaInicio.toLocaleDateString("es-MX", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="py-3 font-bold text-black">Duración Estimada:</td>
              <td className="py-3 text-black">{duracion}</td>
            </tr>
            {fechaFin && (
              <tr className="border-b border-gray-400">
                <td className="py-3 font-bold text-black">Fecha de Término:</td>
                <td className="py-3 text-black">
                  {fechaFin.toLocaleDateString("es-MX", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </td>
              </tr>
            )}
            <tr className="border-b border-gray-400">
              <td className="py-3 font-bold text-black">Estado Actual:</td>
              <td className="py-3 text-black font-bold">{alumno.status}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Observaciones */}
      {alumno.observaciones && (
        <div className="mb-8">
          <h4 className="font-bold text-base text-black uppercase border-b-2 border-black pb-2 mb-4">
            III. Observaciones
          </h4>
          <p className="text-sm text-black text-justify leading-relaxed border border-gray-400 p-3">
            {alumno.observaciones}
          </p>
        </div>
      )}

      {/* Texto de cierre */}
      <div className="mb-12">
        <p className="text-black text-justify leading-relaxed">
          Se extiende la presente autorización para los fines que al interesado(a) convengan, haciendo constar 
          que el(la) estudiante se encuentra debidamente inscrito(a) y autorizado(a) para realizar su residencia 
          profesional en la institución mencionada.
        </p>
      </div>

      {/* Fecha y lugar */}
      <div className="mb-16 text-right">
        <p className="text-sm text-black font-semibold">
          Zacatecas, Zacatecas a {fechaActual}
        </p>
      </div>

      {/* Firmas */}
      <div className="mt-24">
        <div className="grid grid-cols-2 gap-16">
          <div className="text-center">
            <div className="border-t-2 border-black pt-3 mt-24">
              <p className="text-sm font-bold text-black uppercase">
                Director(a)
              </p>
              <p className="text-xs text-black mt-1">
                Escuela Normal Benemérita y Centenaria
              </p>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t-2 border-black pt-3 mt-24">
              <p className="text-sm font-bold text-black uppercase">
                Coordinador(a) de Residencias
              </p>
              <p className="text-xs text-black mt-1">
                Escuela Normal Benemérita y Centenaria
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Nota al pie */}
      <div className="absolute bottom-12 left-16 right-16">
        <p className="text-xs text-center text-black border-t border-gray-400 pt-3">
          Este documento es válido únicamente con las firmas y sellos oficiales correspondientes.
        </p>
      </div>

      {/* Código de verificación */}
      <div className="absolute bottom-6 right-16 text-xs text-gray-600 font-mono">
        {alumno.matricula}-{new Date().getFullYear()}
      </div>
    </div>
  );
}
