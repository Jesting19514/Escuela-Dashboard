import mongoose from "mongoose";

export const getFiltros = async (req, res) => {
  try {
    const { tipo, estado } = req.query;

    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);

    // Estados: combina NOM_ENT y "Entidad federativa"
    if (tipo === "estados") {
      const estadosNomEnt = await col.distinct("NOM_ENT", {});
      const estadosAlt = await col.distinct("Entidad federativa", {});
      const estados = [...new Set([...estadosNomEnt, ...estadosAlt].filter(Boolean))].sort();
      return res.json({ estados });
    }

    // Municipios por estado: combina NOM_MUN y "Municipio"
    if (tipo === "municipios") {
      if (!estado) return res.json({ municipios: [] });
      const filtroEstado = { $or: [{ NOM_ENT: estado }, { "Entidad federativa": estado }] };
      const municipiosNom = await col.distinct("NOM_MUN", filtroEstado);
      const municipiosAlt = await col.distinct("Municipio", filtroEstado);
      const municipios = [...new Set([...municipiosNom, ...municipiosAlt].filter(Boolean))].sort();
      return res.json({ municipios });
    }

    return res.status(400).json({ error: "Parámetro 'tipo' inválido" });
  } catch (err) {
    console.error("Error en backend /api/filtros:", err);
    res.status(500).json({ error: "Error al obtener filtros" });
  }
};
