export async function GET(req) {
  try {
    // 🔹 Tomamos los parámetros de la URL (paginación, filtros, etc.)
    const { searchParams } = new URL(req.url);
    const queryString = searchParams.toString();

    // 🔹 URL del backend (usa variable de entorno o fallback a localhost)
    const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

    // 🔹 Llamada al backend Express
    const response = await fetch(`${backendURL}/api/escuelas?${queryString}`);

    if (!response.ok) {
      throw new Error(`Error del backend: ${response.status}`);
    }

    const data = await response.json();
    return Response.json(data);
  } catch (err) {
    console.error("Error al conectar con el backend:", err);
    return new Response("Error al conectar con el backend", { status: 500 });
  }
}
