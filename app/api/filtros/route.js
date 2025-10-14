import clientPromise from "@/lib/mongo";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const tipo = searchParams.get("tipo"); // "estados" | "municipios"
    const estado = searchParams.get("estado");

    const client = await clientPromise;
    const db = client.db(process.env.MONGO_DB);
    const col = db.collection(process.env.MONGO_COLLECTION);

    // 🔹 Obtener lista de estados únicos
    if (tipo === "estados") {
      const estados = await col.distinct("NOM_ENT", {});
      return Response.json({ estados: estados.sort() });
    }

    // 🔹 Obtener municipios según estado
    if (tipo === "municipios") {
      if (!estado) return Response.json({ municipios: [] });
      const municipios = await col.distinct("NOM_MUN", { NOM_ENT: estado });
      return Response.json({ municipios: municipios.sort() });
    }

    return Response.json({ error: "Parámetro 'tipo' inválido" }, { status: 400 });
  } catch (err) {
    console.error("Error en /api/filtros:", err);
    return Response.json({ error: "Error al obtener filtros" }, { status: 500 });
  }
}
