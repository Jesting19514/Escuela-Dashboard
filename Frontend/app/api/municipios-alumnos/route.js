import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const estado = searchParams.get('estado');
    
    const url = estado 
      ? `${API_URL}/api/alumnos/municipios?estado=${encodeURIComponent(estado)}`
      : `${API_URL}/api/alumnos/municipios`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching municipios:", error);
    return NextResponse.json(
      { message: "Error al obtener municipios" },
      { status: 500 }
    );
  }
}

