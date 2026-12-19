import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPrisma } from "@haricreatives/db";
import "./env.js";
import { decryptImage, encryptImage } from "./media-crypto.js";

const files = [
  ["aurevia-hero", "aurevia-hero.jpg"],
  ["aurevia-story-materials", "aurevia-story-materials.jpg"],
  ["aurevia-story-living", "aurevia-story-living.jpg"],
  ["aurevia-hills", "aurevia-hills.jpg"],
  ["aurevia-central", "aurevia-central.jpg"],
  ["aurevia-lakeside", "aurevia-lakeside.jpg"],
  ["aurevia-closing-landscape", "aurevia-closing-landscape.jpg"],
] as const;

const sourceDir = path.resolve(__dirname, "../media-source");

async function main() {
const prisma = getPrisma();

for (const [key, filename] of files) {
  const plain = await readFile(path.join(sourceDir, filename));
  const encrypted = encryptImage(plain);
  await prisma.mediaAsset.upsert({
    where: { key },
    create: { key, mimeType: "image/jpeg", ...encrypted },
    update: { mimeType: "image/jpeg", ...encrypted },
  });
  const stored = await prisma.mediaAsset.findUniqueOrThrow({ where: { key } });
  const restored = decryptImage(stored);
  const ciphertext = Buffer.from(stored.ciphertext);
  if (ciphertext.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) || !restored.subarray(0, 3).equals(plain.subarray(0, 3))) {
    throw new Error(`Encryption check failed for ${key}`);
  }
  console.log(`stored ${key}`);
}

await prisma.$disconnect();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
