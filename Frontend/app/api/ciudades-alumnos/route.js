import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const estado = searchParams.get('estado');
    const municipio = searchParams.get('municipio');
    
    const params = new URLSearchParams();
    if (estado) params.set('estado', estado);
    if (municipio) params.set('municipio', municipio);
    
    const response = await fetch(`${API_URL}/api/alumnos/ciudades?${params.toString()}`);
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching ciudades:", error);
    return NextResponse.json(
      { message: "Error al obtener ciudades" },
      { status: 500 }
    );
  }
}

