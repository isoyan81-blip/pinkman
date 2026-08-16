// backend/src/services/messageService.ts
import { MessageDirection, MessageStatus } from "@prisma/client";
import { prisma } from "../lib/prisma";

export async function saveIncomingMessage(params: {
  conversationId: string;
  text: string;
  raw: unknown;
  externalMessageId?: string;
}) {
  const [message] = await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId: params.conversationId,
        direction: MessageDirection.IN,
        text: params.text,
        rawPayload: params.raw as any,
        externalMessageId: params.externalMessageId,
        status: MessageStatus.DELIVERED,
      },
    }),
    prisma.conversation.update({
      where: { id: params.conversationId },
      data: { lastMessageAt: new Date(), unread: true },
    }),
  ]);
  return message;
}

export async function saveOutgoingMessage(params: {
  conversationId: string;
  text: string;
  externalMessageId?: string;
  status?: MessageStatus;
}) {
  const [message] = await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId: params.conversationId,
        direction: MessageDirection.OUT,
        text: params.text,
        externalMessageId: params.externalMessageId,
        status: params.status ?? MessageStatus.SENT,
      },
    }),
    prisma.conversation.update({
      where: { id: params.conversationId },
      data: { lastMessageAt: new Date() },
    }),
  ]);
  return message;
}

export async function listMessages(conversationId: string) {
  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
  });
}
