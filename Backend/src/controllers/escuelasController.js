import mongoose from "mongoose";

// Normaliza una escuela a un formato consistente (NOMBRECT, NOM_ENT, etc.) y geometry/location
const normalizeEscuela = (e) => {
  const lat = typeof e["Latitud"] === "number"
    ? e["Latitud"]
    : typeof e.location?.lat === "number"
      ? e.location.lat
      : null;

  const lon = typeof e["Longitud"] === "number"
    ? e["Longitud"]
    : typeof e.location?.lon === "number"
      ? e.location.lon
      : null;

  let coords = null;
  if (Array.isArray(e.location?.coordinates) && e.location.coordinates.length === 2) {
    coords = e.location.coordinates;
  } else if (lat !== null && lon !== null) {
    coords = [lon, lat];
  }

  const nombre = e.NOMBRECT || e["Razón social"] || e["Nombre de la Unidad Económica"];
  const entidad = e.NOM_ENT || e["Entidad federativa"];
  const mun = e.NOM_MUN || e["Municipio"];
  const loc = e.NOM_LOC || e["Localidad"];

  return {
    ...e,
    NOMBRECT: nombre || e.NOMBRECT,
    NOM_ENT: entidad || e.NOM_ENT,
    NOM_MUN: mun || e.NOM_MUN,
    NOM_LOC: loc || e.NOM_LOC,
    location: lat !== null && lon !== null ? { lat, lon } : e.location,
    geometry: coords ? { type: "Point", coordinates: coords } : null,
  };
};

export const getEscuelas = async (req, res) => {
  try {
    // ĞY"İ ConexiÇün directa a la colecciÇün
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);

    // ĞY"¾ Leer parÇ­metros del query
    const {
      estado,
      municipio,
      q,
      nivel,
      modalidad,
      page = 1,
      limit = 50,
    } = req.query;

    // ĞYõÿ ConstrucciÇün dinÇ­mica del filtro (compatibilidad con campos nuevos)
    const filters = [];
    const exactRegex = (value) => ({ $regex: `^${value}$`, $options: "i" });
    const partialRegex = (value) => ({ $regex: value, $options: "i" });

    if (estado) {
      filters.push({
        $or: [
          { NOM_ENT: exactRegex(estado) },
          { "Entidad federativa": exactRegex(estado) },
        ],
      });
    }

    if (municipio) {
      filters.push({
        $or: [
          { NOM_MUN: exactRegex(municipio) },
          { "Municipio": exactRegex(municipio) },
        ],
      });
    }

    if (nivel) filters.push({ NIVEL: Number(nivel) });
    if (modalidad) filters.push({ MODALIDAD: Number(modalidad) });

    if (q) {
      filters.push({
        $or: [
          { NOMBRECT: partialRegex(q) },
          { "Razón social": partialRegex(q) },
          { "Nombre de la Unidad Económica": partialRegex(q) },
        ],
      });
    }

    const filtro = filters.length ? { $and: filters } : {};

    const skip = (Number(page) - 1) * Number(limit);

    // ĞY"û Contar el total real de coincidencias
    const total = await col.countDocuments(filtro);

    // ĞY"û Obtener las escuelas paginadas
    const escuelas = await col
      .find(filtro)
      .skip(skip)
      .limit(Number(limit))
      .toArray();

    // ĞY"û Adaptar formato (geometry opcional)
    const results = escuelas.map(normalizeEscuela);

    // ĞY"û Enviar al frontend
    res.json({
      total,
      results,
    });
  } catch (error) {
    console.error("ƒ?O Error al obtener escuelas:", error);
    res.status(500).json({ message: "Error al obtener escuelas" });
  }
};

export const createEscuela = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);

    const {
      nombre,
      razonSocial,
      actividad,
      entidad,
      municipio,
      localidad,
      lat,
      lon,
      cct,
    } = req.body || {};

    const numericLat = typeof lat === "string" ? Number(lat) : lat;
    const numericLon = typeof lon === "string" ? Number(lon) : lon;

    const doc = {
      "Nombre de la Unidad Económica": nombre || razonSocial || null,
      "Razón social": razonSocial || nombre || null,
      "Nombre de clase de la actividad": actividad || null,
      NOM_ENT: entidad,
      "Entidad federativa": entidad,
      NOM_MUN: municipio,
      "Municipio": municipio,
      NOM_LOC: localidad,
      "Localidad": localidad,
      NOMBRECT: nombre || razonSocial || null,
      CLAVE_CT: cct || null,
      CCT: cct || null,
    };

    if (numericLat && numericLon) {
      doc.Latitud = numericLat;
      doc.Longitud = numericLon;
      doc.location = { lat: numericLat, lon: numericLon, coordinates: [numericLon, numericLat] };
      doc.geometry = { type: "Point", coordinates: [numericLon, numericLat] };
    }

    // Limpia campos nulos
    Object.keys(doc).forEach((k) => {
      if (doc[k] === null || doc[k] === undefined || doc[k] === "") delete doc[k];
    });

    const result = await col.insertOne(doc);
    res.status(201).json({ _id: result.insertedId, ...doc });
  } catch (error) {
    console.error("Error al crear escuela:", error);
    res.status(500).json({ message: "Error al crear escuela" });
  }
};

export const updateEscuela = async (req, res) => {
  try {
    const { id } = req.params;
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);

    const {
      nombre,
      razonSocial,
      actividad,
      entidad,
      municipio,
      localidad,
      lat,
      lon,
      cct,
    } = req.body || {};

    const numericLat = lat === undefined ? undefined : Number(lat);
    const numericLon = lon === undefined ? undefined : Number(lon);

    const doc = {
      "Nombre de la Unidad Económica": nombre ?? undefined,
      "Razón social": razonSocial ?? undefined,
      "Nombre de clase de la actividad": actividad ?? undefined,
      NOM_ENT: entidad ?? undefined,
      "Entidad federativa": entidad ?? undefined,
      NOM_MUN: municipio ?? undefined,
      "Municipio": municipio ?? undefined,
      NOM_LOC: localidad ?? undefined,
      "Localidad": localidad ?? undefined,
      NOMBRECT: nombre ?? razonSocial ?? undefined,
      CLAVE_CT: cct ?? undefined,
      CCT: cct ?? undefined,
    };

    if (!Number.isNaN(numericLat) && !Number.isNaN(numericLon) && lat !== undefined && lon !== undefined) {
      doc.Latitud = numericLat;
      doc.Longitud = numericLon;
      doc.location = { lat: numericLat, lon: numericLon, coordinates: [numericLon, numericLat] };
      doc.geometry = { type: "Point", coordinates: [numericLon, numericLat] };
    }

    // Quitar undefined
    Object.keys(doc).forEach((k) => doc[k] === undefined && delete doc[k]);

    const result = await col.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: doc },
      { returnDocument: "after" }
    );

    if (!result.value) return res.status(404).json({ message: "Escuela no encontrada" });
    res.json(result.value);
  } catch (error) {
    console.error("Error al actualizar escuela:", error);
    res.status(500).json({ message: "Error al actualizar escuela" });
  }
};

export const deleteEscuela = async (req, res) => {
  try {
    const { id } = req.params;
    const db = mongoose.connection.db;
    const col = db.collection(process.env.MONGO_COLLECTION);

    const result = await col.deleteOne({ _id: new mongoose.Types.ObjectId(id) });
    if (result.deletedCount === 0) return res.status(404).json({ message: "Escuela no encontrada" });
    res.json({ message: "Escuela eliminada" });
  } catch (error) {
    console.error("Error al eliminar escuela:", error);
    res.status(500).json({ message: "Error al eliminar escuela" });
  }
};
