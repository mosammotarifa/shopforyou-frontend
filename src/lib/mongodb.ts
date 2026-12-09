import { MongoClient } from "mongodb";

const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
};

function createMongoClient(): MongoClient {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is not set. Please define it in .env."
    );
  }
  return new MongoClient(uri);
}

export const mongoClient: MongoClient =
  globalForMongo._mongoClient ?? createMongoClient();

if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClient = mongoClient;
}

export const db = mongoClient.db(process.env.MONGODB_DB || "shopforyou");
