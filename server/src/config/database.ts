import mongoose from "mongoose";
import { env } from "./env.js";

export const supportsMongoTransactions = (hello: { setName?: unknown; msg?: unknown }): boolean =>
  (typeof hello.setName === "string" && hello.setName.length > 0) || hello.msg === "isdbgrid";

export async function connectDatabase(): Promise<void> {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const hello = await mongoose.connection.db!.admin().command({ hello: 1 });
  if (!supportsMongoTransactions(hello)) {
    await mongoose.disconnect();
    throw new Error("MongoDB replica set or sharded cluster is required for transactional recall workflows");
  }
  console.info("MongoDB connected with transaction support");
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
