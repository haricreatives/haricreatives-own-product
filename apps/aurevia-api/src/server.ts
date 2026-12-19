import cors from "cors";
import express from "express";
import { getPrisma } from "@haricreatives/db";
import { webOrigin } from "./env.js";
import { mediaRouter } from "./media-routes.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: webOrigin }));
  app.use(express.json());
  app.use("/api/v1/media", mediaRouter);

  app.get("/health", async (_request, response) => {
    try {
      await getPrisma().$queryRaw`SELECT 1`;
      response.json({
        status: "ok",
        service: "aurevia-api",
        database: "up",
        timestamp: new Date().toISOString(),
      });
    } catch {
      response.status(503).json({
        status: "degraded",
        service: "aurevia-api",
        database: "down",
        timestamp: new Date().toISOString(),
      });
    }
  });

  app.use(
    (
      error: unknown,
      _request: express.Request,
      response: express.Response,
      _next: express.NextFunction,
    ) => {
      console.error(error);
      response.status(500).json({ error: "Aurevia could not complete that request." });
    },
  );

  return app;
}
