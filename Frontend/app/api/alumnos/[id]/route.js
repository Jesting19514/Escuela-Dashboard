import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    const response = await fetch(`${API_URL}/api/alumnos/${id}`);
    const data = await response.json();
    
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching alumno:", error);
    return NextResponse.json(
      { message: "Error al obtener alumno" },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    
    const response = await fetch(`${API_URL}/api/alumnos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error updating alumno:", error);
    return NextResponse.json(
      { message: "Error al actualizar alumno" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    
    const response = await fetch(`${API_URL}/api/alumnos/${id}`, {
      method: "DELETE",
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error deleting alumno:", error);
    return NextResponse.json(
      { message: "Error al eliminar alumno" },
      { status: 500 }
    );
  }
}

