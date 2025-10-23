import { MongoClient } from "mongodb";

const uri = process.env.MONGO_URL;
if (!uri) throw new Error("❌ FALTA MONGO_URL en tu archivo .env.local");

let client;
let clientPromise;

if (!global._mongoClientPromise) {
  client = new MongoClient(uri);
  global._mongoClientPromise = client.connect();
}

clientPromise = global._mongoClientPromise;

// ✅ Export por default para que funcione: `import clientPromise from "@/lib/mongo"`
export default clientPromise;

/**
 * Helper opcional para obtener una colección directamente.
 * Ejemplo de uso:
 *   const col = await getCollection();
 */
export async function getCollection(
  name = process.env.MONGO_COLLECTION || "Escuelas"
) {
  const client = await clientPromise;
  return client.db(process.env.MONGO_DB || "DatosNormal").collection(name);
}
