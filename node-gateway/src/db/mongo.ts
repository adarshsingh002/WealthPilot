import { MongoClient, Db } from "mongodb";

let cachedDb: Db | null = null;

export async function getDb(): Promise<Db> {
  if (cachedDb) return cachedDb;

  const uri = process.env.MONGO_URI;
  const dbName = process.env.MONGO_DB_NAME ?? "portfolio_manager";

  if (!uri) {
    throw new Error("MONGO_URI is not configured.");
  }

  const client = new MongoClient(uri);
  await client.connect();
  cachedDb = client.db(dbName);
  return cachedDb;
}
