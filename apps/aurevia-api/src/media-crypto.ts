import { createCipheriv, createDecipheriv, randomBytes, timingSafeEqual } from "node:crypto";

function encryptionKey() {
  const raw = process.env.AUREVIA_IMAGE_ENCRYPTION_KEY ?? "";
  if (!/^[0-9a-f]{64}$/i.test(raw)) {
    throw new Error("AUREVIA_IMAGE_ENCRYPTION_KEY must be 64 hex characters.");
  }
  return Buffer.from(raw, "hex");
}

export function encryptImage(plain: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plain), cipher.final()]);
  return { iv, authTag: cipher.getAuthTag(), ciphertext };
}

export function decryptImage(payload: { iv: Uint8Array; authTag: Uint8Array; ciphertext: Uint8Array }) {
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(payload.iv));
  decipher.setAuthTag(Buffer.from(payload.authTag));
  return Buffer.concat([decipher.update(Buffer.from(payload.ciphertext)), decipher.final()]);
}

export function uploadAuthorized(header: string | undefined) {
  const expected = process.env.AUREVIA_IMAGE_UPLOAD_TOKEN ?? "";
  const provided = header ?? "";
  if (expected.length < 16 || expected.length !== provided.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
}
