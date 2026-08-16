// backend/src/services/clientService.ts
import { ChannelType } from "@prisma/client";
import { prisma } from "../lib/prisma";

interface ResolveClientInput {
  channel: ChannelType;
  externalId: string;
  phone?: string;
  name?: string;
}

/**
 * Ключевая логика "автоматической регистрации клиентов":
 *
 *  1. Если для этой пары (channel, externalId) уже есть диалог — клиент уже известен,
 *     возвращаем его (никогда не создаём дубликат по одному и тому же чату).
 *  2. Иначе, если пришёл номер телефона и клиент с таким телефоном уже существует
 *     (писал раньше из другого канала) — привязываем новый диалог к нему же.
 *  3. Иначе — новый клиент.
 */
export async function resolveClientForIncoming(input: ResolveClientInput) {
  const existingConversation = await prisma.conversation.findUnique({
    where: { channel_externalId: { channel: input.channel, externalId: input.externalId } },
    include: { client: true },
  });
  if (existingConversation) {
    return existingConversation.client;
  }

  if (input.phone) {
    const byPhone = await prisma.client.findUnique({ where: { phone: input.phone } });
    if (byPhone) return byPhone;
  }

  return prisma.client.create({
    data: {
      name: input.name,
      phone: input.phone,
    },
  });
}

export async function updateClient(
  clientId: string,
  data: { name?: string; phone?: string; carMake?: string; carModel?: string; notes?: string }
) {
  return prisma.client.update({ where: { id: clientId }, data });
}
