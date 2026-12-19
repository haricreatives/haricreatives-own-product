import { getPrisma } from "@haricreatives/db";
import { Router } from "express";
import multer from "multer";
import { decryptImage, encryptImage, uploadAuthorized } from "./media-crypto.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter(_request, file, callback) {
    if (file.mimetype === "image/jpeg" || file.mimetype === "image/png" || file.mimetype === "image/webp") {
      callback(null, true);
      return;
    }
    callback(new Error("Only JPEG, PNG, and WebP images can be stored."));
  },
});

export const mediaRouter = Router();

mediaRouter.get("/:key", async (request, response, next) => {
  try {
    const key = request.params.key;
    if (typeof key !== "string" || !/^[a-z0-9-]+$/.test(key)) {
      response.status(400).json({ error: "Unknown image." });
      return;
    }

    const asset = await getPrisma().mediaAsset.findUnique({ where: { key } });
    if (!asset) {
      response.status(404).json({ error: "Image not found." });
      return;
    }

    const plain = decryptImage(asset);
    response.setHeader("Content-Type", asset.mimeType);
    response.setHeader("Cache-Control", "private, no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.send(plain);
  } catch (error) {
    next(error);
  }
});

mediaRouter.post("/", upload.single("image"), async (request, response, next) => {
  try {
    if (!uploadAuthorized(request.header("x-upload-token"))) {
      response.status(401).json({ error: "A valid upload token is required." });
      return;
    }

    const key = typeof request.body.key === "string" ? request.body.key.trim() : "";
    if (!/^[a-z0-9-]+$/.test(key) || !request.file) {
      response.status(400).json({ error: "Provide an image file and a lowercase key." });
      return;
    }

    const encrypted = encryptImage(request.file.buffer);
    await getPrisma().mediaAsset.upsert({
      where: { key },
      create: { key, mimeType: request.file.mimetype, ...encrypted },
      update: { mimeType: request.file.mimetype, ...encrypted },
    });

    response.status(201).json({ key });
  } catch (error) {
    next(error);
  }
});
