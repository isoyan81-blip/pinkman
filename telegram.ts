// backend/src/channels/telegram.ts
import { ChannelType } from "@prisma/client";
import { env } from "../config/env";
import { ChannelAdapter, ParsedIncoming } from "./types";

const API_BASE = `https://api.telegram.org/bot${env.telegramBotToken}`;

/**
 * Настройка (один раз, после деплоя backend):
 *   curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
 *        -d "url=https://<your-backend>.onrender.com/webhooks/telegram"
 *
 * Telegram сам шлёт POST на этот URL при каждом новом апдейте — polling не нужен.
 */
export const telegramAdapter: ChannelAdapter = {
  channel: ChannelType.TELEGRAM,

  parseIncoming(body: any): ParsedIncoming[] {
    const message = body?.message;
    if (!message) return [];

    const text: string | undefined = message.text ?? message.caption;
    if (!text) return []; // игнорируем стикеры/фото без подписи в MVP

    const chatId = String(message.chat?.id);
    const from = message.from ?? {};
    const name = [from.first_name, from.last_name].filter(Boolean).join(" ") || from.username;

    // Телефон приходит, только если пользователь явно поделился контактом
    const phone = message.contact?.phone_number
      ? normalizePhone(message.contact.phone_number)
      : undefined;

    return [
      {
        externalId: chatId,
        externalName: name,
        phone,
        text,
        raw: body,
        externalMessageId: String(message.message_id),
      },
    ];
  },

  async sendMessage(externalId, text) {
    const res = await fetch(`${API_BASE}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: externalId, text }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(`Telegram send failed: ${JSON.stringify(data)}`);
    }
    return { externalMessageId: String(data.result?.message_id) };
  },
};

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, "");
}
