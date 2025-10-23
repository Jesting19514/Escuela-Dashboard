import mongoose from "mongoose";

export const getFiltros = async (req, res) => {
  try {
    const { tipo, estado } = req.query;

    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);

    // 🔹 Obtener lista de estados únicos
    if (tipo === "estados") {
      const estados = await col.distinct("NOM_ENT", {});
      return res.json({ estados: estados.sort() });
    }

    // 🔹 Obtener municipios según estado
    if (tipo === "municipios") {
      if (!estado) return res.json({ municipios: [] });
      const municipios = await col.distinct("NOM_MUN", { NOM_ENT: estado });
      return res.json({ municipios: municipios.sort() });
    }

    return res.status(400).json({ error: "Parámetro 'tipo' inválido" });
  } catch (err) {
    console.error("Error en backend /api/filtros:", err);
    res.status(500).json({ error: "Error al obtener filtros" });
  }
};
