// backend/src/channels/whatsapp.ts
import { ChannelType } from "@prisma/client";
import { env } from "../config/env";
import { ChannelAdapter, ParsedIncoming } from "./types";

const BASE = `https://api.green-api.com/waInstance${env.greenApiInstanceId}`;

/**
 * Настройка (Green API, https://green-api.com):
 *   1. Создать инстанс, привязать WhatsApp-номер (сканирование QR в личном кабинете).
 *   2. В настройках инстанса указать Webhook URL:
 *        https://<your-backend>.onrender.com/webhooks/whatsapp
 *   3. Включить "Incoming messages webhook" в настройках инстанса.
 *
 * Если используется Ultramsg вместо Green API — формат вебхука отличается,
 * но структура адаптера (parseIncoming/sendMessage) остаётся такой же:
 * достаточно завести ultramsg.ts по этому образцу и подставить в registry.
 */
export const whatsappAdapter: ChannelAdapter = {
  channel: ChannelType.WHATSAPP,

  parseIncoming(body: any): ParsedIncoming[] {
    // Green API: интересует только входящее текстовое сообщение
    if (body?.typeWebhook !== "incomingMessageReceived") return [];

    const chatId: string | undefined = body?.senderData?.chatId; // "37200000000@c.us"
    const text: string | undefined =
      body?.messageData?.textMessageData?.textMessage ??
      body?.messageData?.extendedTextMessageData?.text;

    if (!chatId || !text) return [];

    return [
      {
        externalId: chatId,
        externalName: body?.senderData?.senderName,
        phone: normalizePhone(chatId),
        text,
        raw: body,
        externalMessageId: body?.idMessage,
      },
    ];
  },

  async sendMessage(externalId, text) {
    const res = await fetch(`${BASE}/sendMessage/${env.greenApiToken}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId: externalId, message: text }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Green API send failed: ${JSON.stringify(data)}`);
    }
    return { externalMessageId: data.idMessage };
  },
};

function normalizePhone(chatId: string): string {
  // "37200000000@c.us" -> "+37200000000"
  const digits = chatId.split("@")[0];
  return "+" + digits;
}
