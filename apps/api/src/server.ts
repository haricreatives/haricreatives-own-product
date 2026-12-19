import cors from "cors";
import express from "express";
import { webOrigin } from "./env.js";
import { getPrisma } from "@haricreatives/db";

type CreateUserBody = {
  email?: unknown;
  name?: unknown;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function createApp() {
  const app = express();

  app.use(cors({ origin: webOrigin }));
  app.use(express.json());

  app.get("/health", async (_request, response) => {
    try {
      await getPrisma().$queryRaw`SELECT 1`;
      response.json({
        status: "ok",
        service: "api",
        database: "up",
        timestamp: new Date().toISOString(),
      });
    } catch {
      response.status(503).json({
        status: "degraded",
        service: "api",
        database: "down",
        timestamp: new Date().toISOString(),
      });
    }
  });

  app.get("/api/v1/users", async (_request, response, next) => {
    try {
      const users = await getPrisma().user.findMany({
        orderBy: { createdAt: "desc" },
      });
      response.json({ users });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/v1/users", async (request, response, next) => {
    try {
      const body = request.body as CreateUserBody;
      const email = isNonEmptyString(body.email) ? body.email.trim().toLowerCase() : "";
      const name = isNonEmptyString(body.name) ? body.name.trim() : "";

      if (!email.includes("@") || name.length === 0) {
        response.status(400).json({
          error: "A name and a valid email are required.",
        });
        return;
      }

      const user = await getPrisma().user.create({
        data: { email, name },
      });
      response.status(201).json({ user });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        response.status(409).json({ error: "That email is already registered." });
        return;
      }
      next(error);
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
      response.status(500).json({ error: "The API could not complete that request." });
    },
  );

  return app;
}
