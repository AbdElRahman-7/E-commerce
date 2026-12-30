import mongoose from "mongoose";

type ConnectionCache = { promise: Promise<typeof mongoose> | null };

// Serverless functions and dev reloads run this module more than once per process.
const globalCache = globalThis as typeof globalThis & {
  mongooseCache?: ConnectionCache;
};
const cache = (globalCache.mongooseCache ??= { promise: null });

export const isDatabaseConfigured = () => Boolean(process.env.MONGODB_URI);

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI must be configured before using the database.");
  }

  cache.promise ??= mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB || "ecommerce",
    serverSelectionTimeoutMS: 5000,
  });

  try {
    return await cache.promise;
  } catch (error) {
    // Allow the next request to try again.
    cache.promise = null;
    throw error;
  }
}
