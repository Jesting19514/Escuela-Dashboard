// scripts/test-db.js
import clientPromise from "../lib/mongodb.js";

async function testConnection() {
    try {
        const client = await clientPromise;
        const db = client.db();
        // Solo listar colecciones como prueba
        const collections = await db.listCollections().toArray();
        console.log("✅ Conexión exitosa a MongoDB");
        console.log("Colecciones disponibles:", collections.map(c => c.name));
    } catch (err) {
        console.error("❌ Error conectando a MongoDB:", err.message);
    } finally {
        process.exit(0);
    }
}

testConnection();
