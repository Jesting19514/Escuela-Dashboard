export async function PUT(req, { params }) {
  try {
    const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
    const cookie = req.headers.get("cookie") || "";
    const body = await req.json();
    const res = await fetch(`${backendURL}/api/users/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    console.error("Error actualizando usuario:", err);
    return new Response("Error al actualizar usuario", { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
    const cookie = req.headers.get("cookie") || "";
    const res = await fetch(`${backendURL}/api/users/${params.id}`, {
      method: "DELETE",
      credentials: "include",
      headers: { cookie },
    });
    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    console.error("Error eliminando usuario:", err);
    return new Response("Error al eliminar usuario", { status: 500 });
  }
}
