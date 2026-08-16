// frontend/src/lib/api.ts
import { Client, Conversation, Message } from "../types";

const API_BASE = import.meta.env.VITE_API_BASE as string; // напр. https://your-backend.onrender.com/api

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
  return res.json();
}

export const api = {
  getConversations: () => request<Conversation[]>("/conversations"),
  getMessages: (conversationId: string) =>
    request<Message[]>(`/conversations/${conversationId}/messages`),
  markRead: (conversationId: string) =>
    request(`/conversations/${conversationId}/read`, { method: "POST" }),
  sendMessage: (conversationId: string, text: string) =>
    request<Message>("/messages/send", {
      method: "POST",
      body: JSON.stringify({ conversationId, text }),
    }),
  updateClient: (clientId: string, data: Partial<Client>) =>
    request<Client>(`/clients/${clientId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};
