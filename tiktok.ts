// backend/src/channels/tiktok.ts
import { ChannelType } from "@prisma/client";
import { ChannelAdapter, ParsedIncoming } from "./types";

/**
 * TikTok Business Messaging API на момент написания доступен по заявке
 * (нужен approved TikTok for Business аккаунт + отдельное согласование доступа
 * к Direct Messages API). Структура ниже — рабочий каркас: как только у вас
 * будет доступ и токены, нужно будет:
 *   1. Реализовать parseIncoming() под реальный формат вебхука TikTok.
 *   2. Реализовать sendMessage() — вызов их send-message эндпоинта.
 *   3. Добавить URL вебхука в кабинете TikTok for Business:
 *        https://<your-backend>.onrender.com/webhooks/tiktok
 *
 * До тех пор канал зарегистрирован в системе (виден в UI, есть ChannelConfig),
 * но входящие/исходящие вызовут понятную ошибку вместо падения сервера.
 */
export const tiktokAdapter: ChannelAdapter = {
  channel: ChannelType.TIKTOK,

  parseIncoming(_body: unknown): ParsedIncoming[] {
    console.warn("[tiktok] parseIncoming: TikTok Business Messaging API ещё не подключён");
    return [];
  },

  async sendMessage(_externalId, _text) {
    throw new Error(
      "TikTok Business Messaging API ещё не подключён. Реализуйте sendMessage в channels/tiktok.ts после получения доступа."
    );
  },
};
