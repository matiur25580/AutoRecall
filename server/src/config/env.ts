import "dotenv/config";
import { z } from "zod";
import { hasMongoCredentials, isMongoTransportAllowed } from "./mongo-uri.js";

const DEVELOPMENT_JWT_SECRET = "autorecall-development-secret-change-me";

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
    JWT_SECRET: z.string().min(32).default(DEVELOPMENT_JWT_SECRET),
  })
  .superRefine((value, context) => {
    if (!isMongoTransportAllowed(value.MONGODB_URI, value.NODE_ENV)) {
      context.addIssue({
        code: "custom",
        path: ["MONGODB_URI"],
        message:
          "Production MONGODB_URI must use TLS with certificate and hostname verification enabled",
      });
    }
    if (value.NODE_ENV === "production") {
      const secret = value.JWT_SECRET;
      const placeholder =
        /^(?:replace|change|your|example|placeholder|development|default)(?:[-_\\s]|$)/i.test(secret) ||
        /(?:change[-_ ]?me|replace[-_ ]?me|your[-_ ]?secret|placeholder|example[-_ ]?secret)/i.test(secret);
      if (secret === DEVELOPMENT_JWT_SECRET || placeholder) {
        context.addIssue({
          code: "custom",
          path: ["JWT_SECRET"],
          message: "Production requires a unique high-entropy JWT_SECRET; development defaults and placeholder values are not allowed",
        });
      }
    }
  });

export function parseEnv(input: NodeJS.ProcessEnv) {
  return schema.parse(input);
}

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment configuration", parsed.error.flatten().fieldErrors);
  process.exit(1);
}
export const env = parsed.data;
