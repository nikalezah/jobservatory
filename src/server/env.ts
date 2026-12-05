import { z } from "zod";

const schema = z.object({
  HOST: z.string().default("127.0.0.1"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATA_DIR: z.string().default("./data"),
});

export const env = schema.parse(process.env);

export const isDev = process.env.NODE_ENV !== "production";
