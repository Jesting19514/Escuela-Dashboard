import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/api/alumnos/estados`);
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching estados:", error);
    return NextResponse.json(
      { message: "Error al obtener estados" },
      { status: 500 }
    );
  }
}

