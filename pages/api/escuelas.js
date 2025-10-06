// pages/api/escuelas.js
import clientPromise from "../../lib/mongodb"; // Importa la conexión a MongoDB desde lib/mongodb.js

// Handler de la API (Next.js usa esta convención en /pages/api)
export default async function handler(req, res) {
  try {
    // Obtiene la conexión a la base de datos
    const db = (await clientPromise).db();

    // Extrae parámetros enviados en la URL (query string)
    const { latMin, latMax, lonMin, lonMax, estado, municipio, nombre } = req.query;

    // Objeto donde se irán agregando las condiciones de búsqueda
    const query = {};

    // ============================
    // Lazy loading con bounding box
    // ============================
    // Si se reciben coordenadas, filtra las escuelas que estén dentro de ese rango
    if (latMin && latMax && lonMin && lonMax) {
      query["location.lat"] = { $gte: parseFloat(latMin), $lte: parseFloat(latMax) }; // latitud dentro del rango
      query["location.lon"] = { $gte: parseFloat(lonMin), $lte: parseFloat(lonMax) }; // longitud dentro del rango
    }

    // ============================
    // Filtros opcionales adicionales
    // ============================
    if (estado) query.NOM_ENT = estado; // Filtra por estado exacto
    if (municipio) query.NOM_MUN = municipio; // Filtra por municipio exacto
    if (nombre) query.NOMBRECT = { $regex: nombre, $options: "i" }; // Filtra por nombre usando regex (case-insensitive)

    // ============================
    // Ejecutar la consulta en MongoDB
    // ============================
    const escuelas = await db.collection("prueba") // Colección llamada "prueba"
      .find(query)          // Busca con los filtros construidos
      .limit(1000)          // Límite de resultados por request (seguridad / performance)
      .toArray();           // Convierte el cursor en arreglo

    // Devuelve los resultados en formato JSON
    res.status(200).json(escuelas);

  } catch (err) {
    // Manejo de errores
    console.error(err);
    res.status(500).json({ error: "Error cargando escuelas" });
  }
}
