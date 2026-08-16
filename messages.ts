// backend/src/routes/messages.ts
import { Router } from "express";
import { getAdapter } from "../channels";
import {
  listConversations,
  getConversationWithClient,
  markAsRead,
} from "../services/conversationService";
import { listMessages, saveOutgoingMessage } from "../services/messageService";
import { MessageStatus } from "@prisma/client";

export const messagesRouter = Router();

/** Список диалогов для левой колонки. */
messagesRouter.get("/conversations", async (_req, res) => {
  const conversations = await listConversations();
  res.json(conversations);
});

/** История сообщений диалога для центральной колонки. */
messagesRouter.get("/conversations/:id/messages", async (req, res) => {
  const messages = await listMessages(req.params.id);
  res.json(messages);
});

/** Пометить диалог прочитанным (снять бейдж "новое сообщение"). */
messagesRouter.post("/conversations/:id/read", async (req, res) => {
  const conversation = await markAsRead(req.params.id);
  res.json(conversation);
});

/** Отправка ответа клиенту — определяет канал по диалогу и вызывает нужный адаптер. */
messagesRouter.post("/messages/send", async (req, res) => {
  const { conversationId, text } = req.body as { conversationId?: string; text?: string };
  if (!conversationId || !text?.trim()) {
    return res.status(400).json({ error: "conversationId и text обязательны" });
  }

  const conversation = await getConversationWithClient(conversationId);
  if (!conversation) return res.status(404).json({ error: "Диалог не найден" });

  const adapter = getAdapter(conversation.channel);

  try {
    const result = await adapter.sendMessage(conversation.externalId, text);
    const message = await saveOutgoingMessage({
      conversationId,
      text,
      externalMessageId: result.externalMessageId,
      status: MessageStatus.SENT,
    });
    res.json(message);
  } catch (err: any) {
    // Сохраняем как FAILED, чтобы администратор видел в чате, что сообщение не ушло
    const message = await saveOutgoingMessage({
      conversationId,
      text,
      status: MessageStatus.FAILED,
    });
    console.error("[send] failed:", err.message);
    res.status(502).json({ error: "Не удалось отправить сообщение в канал", message });
  }
});
