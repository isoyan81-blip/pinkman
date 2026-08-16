// backend/src/routes/webhooks.ts
import { Router } from "express";
import { getAdapterBySlug } from "../channels";
import { resolveClientForIncoming } from "../services/clientService";
import { resolveConversation } from "../services/conversationService";
import { saveIncomingMessage } from "../services/messageService";

export const webhooksRouter = Router();

/**
 * Meta (Instagram) присылает GET-запрос при подключении вебхука в консоли —
 * нужно ответить hub.challenge, иначе Meta не даст сохранить настройку.
 */
webhooksRouter.get("/:channel", (req, res) => {
  const adapter = getAdapterBySlug(req.params.channel);
  if (!adapter?.verifyWebhook) {
    return res.status(404).send("Unknown channel or no verification needed");
  }
  const challenge = adapter.verifyWebhook(req.query as Record<string, string>);
  if (challenge === null) return res.status(403).send("Verification failed");
  return res.status(200).send(challenge);
});

/**
 * Единая точка входа для всех каналов: POST /webhooks/telegram | whatsapp | instagram | tiktok
 *
 * Каждый канал шлёт сюда свой webhook-пейлог в собственном формате — adapter.parseIncoming()
 * приводит его к общему виду, дальше логика полностью канало-независима:
 *   найти/создать клиента -> найти/создать диалог -> сохранить сообщение.
 *
 * Отвечаем 200 максимально быстро — это требование большинства платформ
 * (Telegram/Meta повторяют доставку, если не получили 200 в течение нескольких секунд).
 */
webhooksRouter.post("/:channel", async (req, res) => {
  const adapter = getAdapterBySlug(req.params.channel);
  if (!adapter) return res.status(404).json({ error: "Unknown channel" });

  // Отвечаем сразу, обработку делаем "в фоне" — простой и надёжный паттерн для MVP
  res.status(200).json({ ok: true });

  try {
    const incomingList = adapter.parseIncoming(req.body);

    for (const incoming of incomingList) {
      const client = await resolveClientForIncoming({
        channel: adapter.channel,
        externalId: incoming.externalId,
        phone: incoming.phone,
        name: incoming.externalName,
      });

      const conversation = await resolveConversation({
        clientId: client.id,
        channel: adapter.channel,
        externalId: incoming.externalId,
        externalName: incoming.externalName,
      });

      await saveIncomingMessage({
        conversationId: conversation.id,
        text: incoming.text,
        raw: incoming.raw,
        externalMessageId: incoming.externalMessageId,
      });
      // Дальше ничего вручную "пушить" на фронтенд не нужно —
      // Supabase Realtime сам разошлёт INSERT по таблице Message подписчикам (см. README).
    }
  } catch (err) {
    console.error(`[webhook:${req.params.channel}] processing error:`, err);
  }
});
