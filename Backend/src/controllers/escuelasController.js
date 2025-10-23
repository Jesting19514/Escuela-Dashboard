import mongoose from "mongoose";

export const getEscuelas = async (req, res) => {
  try {
    // 📦 Conexión directa a la colección
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);

    // 📥 Leer parámetros del query
    const {
      estado,
      municipio,
      q,
      nivel,
      modalidad,
      page = 1,
      limit = 50,
    } = req.query;

    // 🧠 Construcción dinámica del filtro
    const filtro = {};

    if (estado)
      filtro.NOM_ENT = { $regex: `^${estado}$`, $options: "i" };
    if (municipio)
      filtro.NOM_MUN = { $regex: `^${municipio}$`, $options: "i" };
    if (nivel)
      filtro.NIVEL = Number(nivel);
    if (modalidad)
      filtro.MODALIDAD = Number(modalidad);
    if (q)
      filtro.NOMBRECT = { $regex: q, $options: "i" };


    const skip = (Number(page) - 1) * Number(limit);

    // 🔹 Contar el total real de coincidencias
    const total = await col.countDocuments(filtro);

    // 🔹 Obtener las escuelas paginadas
    const escuelas = await col
      .find(filtro)
      .skip(skip)
      .limit(Number(limit))
      .toArray();


    // 🔹 Adaptar formato (geometry opcional)
    const results = escuelas.map((e) => ({
      ...e,
      geometry: e.location
        ? { type: "Point", coordinates: e.location.coordinates }
        : null,
    }));

    // 🔹 Enviar al frontend
    res.json({
      total,
      results,
    });
  } catch (error) {
    console.error("❌ Error al obtener escuelas:", error);
    res.status(500).json({ message: "Error al obtener escuelas" });
  }
};
