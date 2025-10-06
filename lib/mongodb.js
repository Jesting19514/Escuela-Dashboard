// lib/mongodb.js
import { MongoClient } from "mongodb"; // Importa el cliente oficial de MongoDB
import dotenv from "dotenv";           // Permite manejar variables de entorno

// Carga las variables de entorno desde el archivo .env.local
dotenv.config({ path: ".env.local" });

// Obtiene la URI de conexión desde la variable de entorno
const uri = process.env.MONGODB_URI;

// Si no existe la URI en el archivo .env.local, lanza un error
if (!uri) {
    throw new Error("❌ Falta la variable de entorno MONGODB_URI en tu .env.local");
}

// Declaración de variables para el cliente y la promesa de conexión
let client;
let clientPromise;

try {
    // Crea una nueva instancia del cliente de MongoDB
    client = new MongoClient(uri, {
        useNewUrlParser: true,    // Usa el nuevo parser de URL (buena práctica)
        useUnifiedTopology: true, // Manejo unificado de topología (para clusters y replicación)
    });

    // Intenta conectar el cliente
    clientPromise = client.connect()
        .then((conn) => {
            console.log("✅ Conexión exitosa a MongoDB"); // Si conecta bien, muestra mensaje
            return conn; // Retorna la conexión
        })
        .catch((err) => {
            // Si falla la conexión, muestra error y lo lanza
            console.error("❌ Error conectando a MongoDB:", err.message);
            throw err;
        });
} catch (err) {
    // Si ocurre una excepción al crear el cliente, la captura aquí
    console.error("❌ Excepción al crear el cliente de MongoDB:", err.message);
    throw err;
}

// Exporta la promesa del cliente para ser usada en otros módulos
export default clientPromise;
