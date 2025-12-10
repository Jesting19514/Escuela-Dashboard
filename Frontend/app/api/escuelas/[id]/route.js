export async function PUT(req, { params }) {
  try {
    const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
    const body = await req.json();
    const response = await fetch(`${backendURL}/api/escuelas/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    return Response.json(data, { status: response.status });
  } catch (err) {
    console.error("Error al actualizar escuela:", err);
    return new Response("Error al actualizar escuela", { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
    const response = await fetch(`${backendURL}/api/escuelas/${params.id}`, {
      method: "DELETE",
    });
    const data = await response.json();
    return Response.json(data, { status: response.status });
  } catch (err) {
    console.error("Error al eliminar escuela:", err);
    return new Response("Error al eliminar escuela", { status: 500 });
  }
}
