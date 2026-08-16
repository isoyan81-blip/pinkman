// backend/src/services/conversationService.ts
import { ChannelType } from "@prisma/client";
import { prisma } from "../lib/prisma";

export async function resolveConversation(params: {
  clientId: string;
  channel: ChannelType;
  externalId: string;
  externalName?: string;
}) {
  return prisma.conversation.upsert({
    where: { channel_externalId: { channel: params.channel, externalId: params.externalId } },
    update: {
      externalName: params.externalName,
    },
    create: {
      clientId: params.clientId,
      channel: params.channel,
      externalId: params.externalId,
      externalName: params.externalName,
    },
  });
}

export async function listConversations() {
  return prisma.conversation.findMany({
    include: {
      client: true,
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { lastMessageAt: "desc" },
  });
}

export async function markAsRead(conversationId: string) {
  return prisma.conversation.update({
    where: { id: conversationId },
    data: { unread: false },
  });
}

export async function getConversationWithClient(conversationId: string) {
  return prisma.conversation.findUnique({
    where: { id: conversationId },
    include: { client: true },
  });
}
