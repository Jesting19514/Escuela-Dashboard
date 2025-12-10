export async function GET(req) {
  try {
    const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
    const cookie = req.headers.get("cookie") || "";
    const res = await fetch(`${backendURL}/api/users`, {
      headers: { cookie },
      credentials: "include",
    });
    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    console.error("Error obteniendo usuarios:", err);
    return new Response("Error al obtener usuarios", { status: 500 });
  }
}

export async function POST(req) {
  try {
    const backendURL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";
    const body = await req.json();
    const res = await fetch(`${backendURL}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    console.error("Error creando usuario:", err);
    return new Response("Error al crear usuario", { status: 500 });
  }
}
