// backend/src/channels/types.ts
import { ChannelType } from "@prisma/client";

/** Нормализованное входящее сообщение — единый формат для всех каналов. */
export interface ParsedIncoming {
  externalId: string;       // id чата/диалога в рамках канала
  externalName?: string;    // имя/username отправителя, если канал его отдаёт
  phone?: string;           // номер телефона, если канал его отдаёт (WhatsApp, иногда Telegram-контакт)
  text: string;
  raw: unknown;
  externalMessageId?: string;
}

export interface SendResult {
  externalMessageId?: string;
}

export interface ChannelAdapter {
  channel: ChannelType;

  /** Разобрать тело вебхука в список нормализованных сообщений (обычно одно, но не всегда). */
  parseIncoming(body: unknown): ParsedIncoming[];

  /** Отправить исходящее сообщение клиенту в этом канале. */
  sendMessage(externalId: string, text: string): Promise<SendResult>;

  /**
   * Некоторым каналам (Meta Graph API) нужна верификация GET-запросом
   * при подключении вебхука в консоли разработчика.
   */
  verifyWebhook?(query: Record<string, string>): string | null;
}
