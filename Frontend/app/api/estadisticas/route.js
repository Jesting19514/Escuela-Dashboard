import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET(request) {
  try {
    const response = await fetch(`${API_URL}/api/estadisticas`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching estadisticas:", error);
    return NextResponse.json(
      { 
        error: "Error al obtener estadísticas",
        resumen: {
          totalAlumnos: 0,
          alumnosRealizando: 0,
          alumnosTerminados: 0,
          alumnosCancelados: 0,
          totalEscuelas: 0,
          totalCarreras: 0,
          actividadReciente: 0
        },
        alumnosPorCarrera: [],
        alumnosPorStatus: [],
        escuelasPorEstado: [],
        escuelasPorMunicipio: [],
        alumnosPorEscuela: []
      },
      { status: 500 }
    );
  }
}

