// backend/src/routes/clients.ts
import { Router } from "express";
import { updateClient } from "../services/clientService";

export const clientsRouter = Router();

/** Быстрое редактирование карточки клиента (правая колонка UI). */
clientsRouter.patch("/clients/:id", async (req, res) => {
  const { name, phone, carMake, carModel, notes } = req.body as Record<string, string | undefined>;
  try {
    const client = await updateClient(req.params.id, { name, phone, carMake, carModel, notes });
    res.json(client);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});
