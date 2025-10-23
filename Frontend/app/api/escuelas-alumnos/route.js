import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    
    const response = await fetch(`${API_URL}/api/alumnos/escuelas?${queryString}`);
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching escuelas:", error);
    return NextResponse.json(
      { message: "Error al obtener escuelas" },
      { status: 500 }
    );
  }
}

