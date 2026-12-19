import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env");
const envText = fs.readFileSync(envPath, "utf8");

for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^([^#=\s]+)=(.*)$/);
  if (match) {
    process.env[match[1]] = match[2];
  }
}

const databaseName = process.env.POSTGRES_DB ?? "haricreatives";

if (!/^[a-zA-Z0-9_]+$/.test(databaseName)) {
  throw new Error("Database name must contain only letters, numbers, and underscores.");
}

const client = new pg.Client({
  host: process.env.POSTGRES_HOST ?? "127.0.0.1",
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  user: process.env.POSTGRES_USER ?? "postgres",
  password: process.env.POSTGRES_PASSWORD,
  database: "postgres",
});
await client.connect();

const existing = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [
  databaseName,
]);

if (existing.rowCount === 0) {
  await client.query(`CREATE DATABASE "${databaseName}"`);
  console.log(`Created database ${databaseName}`);
} else {
  console.log(`Database ${databaseName} already exists`);
}

await client.end();
