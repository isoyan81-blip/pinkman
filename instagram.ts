// backend/src/channels/instagram.ts
import { ChannelType } from "@prisma/client";
import { env } from "../config/env";
import { ChannelAdapter, ParsedIncoming } from "./types";

const GRAPH_BASE = "https://graph.facebook.com/v19.0";

/**
 * Настройка (Meta for Developers):
 *   1. Создать приложение типа "Business", подключить Instagram-аккаунт (профессиональный)
 *      через привязанную Facebook-страницу.
 *   2. В разделе Webhooks подписаться на объект "Instagram", поле "messages".
 *   3. Указать Callback URL:  https://<your-backend>.onrender.com/webhooks/instagram
 *      Verify Token: значение из META_VERIFY_TOKEN (см. .env) — Meta пришлёт GET-запрос
 *      для проверки, наш verifyWebhook() должен вернуть hub.challenge обратно.
 *   4. Получить Page Access Token с правами instagram_manage_messages,
 *      положить в ChannelConfig.pageAccessToken (или в .env для MVP).
 *
 * Instagram НЕ отдаёт номер телефона — клиент будет создан по externalId (IG user id).
 */
export const instagramAdapter: ChannelAdapter = {
  channel: ChannelType.INSTAGRAM,

  verifyWebhook(query) {
    if (
      query["hub.mode"] === "subscribe" &&
      query["hub.verify_token"] === env.metaVerifyToken
    ) {
      return query["hub.challenge"] ?? "";
    }
    return null;
  },

  parseIncoming(body: any): ParsedIncoming[] {
    const entries = body?.entry ?? [];
    const results: ParsedIncoming[] = [];

    for (const entry of entries) {
      const messagingEvents = entry?.messaging ?? [];
      for (const event of messagingEvents) {
        const text: string | undefined = event?.message?.text;
        const senderId: string | undefined = event?.sender?.id;
        if (!text || !senderId) continue;

        results.push({
          externalId: senderId,
          text,
          raw: event,
          externalMessageId: event?.message?.mid,
        });
      }
    }
    return results;
  },

  async sendMessage(externalId, text) {
    const res = await fetch(`${GRAPH_BASE}/me/messages?access_token=${env.metaPageAccessToken}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient: { id: externalId },
        message: { text },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Instagram send failed: ${JSON.stringify(data)}`);
    }
    return { externalMessageId: data.message_id };
  },
};
