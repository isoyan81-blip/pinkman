// backend/src/app.ts
import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { webhooksRouter } from "./routes/webhooks";
import { messagesRouter } from "./routes/messages";
import { clientsRouter } from "./routes/clients";

export const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

// Единая точка входа для всех платформ: /webhooks/telegram, /webhooks/whatsapp, ...
app.use("/webhooks", webhooksRouter);

// API для фронтенда админки
app.use("/api", messagesRouter);
app.use("/api", clientsRouter);
