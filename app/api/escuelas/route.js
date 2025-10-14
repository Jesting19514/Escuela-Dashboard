import clientPromise from "@/lib/mongo";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const q = searchParams.get("q") || "";
    const estado = searchParams.get("estado") || "";
    const municipio = searchParams.get("municipio") || "";
    const nivel = searchParams.get("nivel");
    const modalidad = searchParams.get("modalidad");

    const client = await clientPromise;
    const db = client.db(process.env.MONGO_DB);
    const col = db.collection(process.env.MONGO_COLLECTION);

    const filter = {};
    if (q) {
      filter.$or = [
        { CLAVE_CT: { $regex: q, $options: "i" } },
        { NOMBRECT: { $regex: q, $options: "i" } },
      ];
    }
    if (estado) filter.NOM_ENT = estado;
    if (municipio) filter.NOM_MUN = municipio;

    // 🔹 Nuevos filtros
    if (nivel) filter.NIVEL = parseInt(nivel);
    if (modalidad) filter.MODALIDAD = parseInt(modalidad);

    const total = await col.countDocuments(filter);
    const results = await col
      .find(filter, {
        projection: {
          _id: 1,
          CLAVE_CT: 1,
          NOMBRECT: 1,
          NOM_ENT: 1,
          NOM_MUN: 1,
          NOM_LOC: 1,
          NIVEL: 1,
          MODALIDAD: 1,
        },
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    return Response.json({ total, results });
  } catch (err) {
    console.error("Error en /api/escuelas:", err);
    return Response.json({ error: "Error al consultar MongoDB" }, { status: 500 });
  }
}
