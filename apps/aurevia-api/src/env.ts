import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const user = encodeURIComponent(process.env.POSTGRES_USER ?? "postgres");
const password = encodeURIComponent(process.env.POSTGRES_PASSWORD ?? "");
const host = process.env.POSTGRES_HOST ?? "127.0.0.1";
const port = process.env.POSTGRES_PORT ?? "5432";
const database = process.env.POSTGRES_DB ?? "haricreatives";

process.env.DATABASE_URL =
  process.env.DATABASE_URL ??
  `postgresql://${user}:${password}@${host}:${port}/${database}`;

export const apiPort = Number(process.env.AUREVIA_API_PORT ?? 4010);
export const webOrigin = process.env.AUREVIA_WEB_ORIGIN ?? "http://localhost:3001";
