// backend/src/channels/index.ts
import { ChannelType } from "@prisma/client";
import { ChannelAdapter } from "./types";
import { telegramAdapter } from "./telegram";
import { whatsappAdapter } from "./whatsapp";
import { instagramAdapter } from "./instagram";
import { tiktokAdapter } from "./tiktok";

const registry: Record<ChannelType, ChannelAdapter> = {
  [ChannelType.TELEGRAM]: telegramAdapter,
  [ChannelType.WHATSAPP]: whatsappAdapter,
  [ChannelType.INSTAGRAM]: instagramAdapter,
  [ChannelType.TIKTOK]: tiktokAdapter,
};

/** URL-слаг -> enum канала (используется в /webhooks/:channel и /api/*) */
const slugToChannel: Record<string, ChannelType> = {
  telegram: ChannelType.TELEGRAM,
  whatsapp: ChannelType.WHATSAPP,
  instagram: ChannelType.INSTAGRAM,
  tiktok: ChannelType.TIKTOK,
};

export function getAdapterBySlug(slug: string): ChannelAdapter | null {
  const channel = slugToChannel[slug.toLowerCase()];
  return channel ? registry[channel] : null;
}

export function getAdapter(channel: ChannelType): ChannelAdapter {
  return registry[channel];
}
