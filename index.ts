// frontend/src/types/index.ts

export type ChannelType = "TELEGRAM" | "WHATSAPP" | "INSTAGRAM" | "TIKTOK";
export type MessageDirection = "IN" | "OUT";
export type MessageStatus = "SENT" | "DELIVERED" | "FAILED";

export interface Client {
  id: string;
  name: string | null;
  phone: string | null;
  carMake: string | null;
  carModel: string | null;
  notes: string | null;
  firstContactAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  direction: MessageDirection;
  text: string;
  status: MessageStatus;
  createdAt: string;
}

export interface Conversation {
  id: string;
  clientId: string;
  channel: ChannelType;
  externalId: string;
  externalName: string | null;
  unread: boolean;
  lastMessageAt: string;
  client: Client;
  messages: Message[]; // при загрузке списка — только последнее сообщение (превью)
}
