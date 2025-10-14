import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB;
const collName = process.env.MONGODB_COLLECTION;

const run = async () => {
  const client = new MongoClient(uri);
  await client.connect();
  await client.db(dbName).collection(collName).createIndex({ location: "2dsphere" });
  console.log("✔ Índice 2dsphere creado en 'location'");
  await client.close();
};

run().catch(console.error);
