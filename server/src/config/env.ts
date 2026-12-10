import "dotenv/config";
import { z } from "zod";
import { hasMongoCredentials, hasSecureMongoTransport } from "./mongo-uri.js";

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4100),
    CLIENT_ORIGIN: z.string().url().default("http://localhost:5174"),
    MONGODB_URI: z
      .string()
      .min(1)
      .default(
        "mongodb://autorecall_app:replace-with-a-unique-password@127.0.0.1:27017/autorecall?authSource=autorecall&replicaSet=rs0",
      )
      .refine(hasMongoCredentials, "MONGODB_URI must include a username and password"),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug"]).default("info"),
    JWT_SECRET: z.string().min(32).default("autorecall-development-secret-change-me"),
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === "production" && !hasSecureMongoTransport(value.MONGODB_URI)) {
      context.addIssue({
        code: "custom",
        path: ["MONGODB_URI"],
        message:
          "Production MONGODB_URI must use TLS with certificate and hostname verification enabled",
      });
    }
  });

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment configuration", parsed.error.flatten().fieldErrors);
  process.exit(1);
}
export const env = parsed.data;
