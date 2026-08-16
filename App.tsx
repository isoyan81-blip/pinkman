// frontend/src/App.tsx
import { useEffect, useState, useCallback } from "react";
import { Conversation, Message } from "./types";
import { api } from "./lib/api";
import { supabase } from "./lib/supabaseClient";
import { ConversationList } from "./components/ConversationList";
import { ChatWindow } from "./components/ChatWindow";
import { ClientPanel } from "./components/ClientPanel";

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [active, setActive] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  const refreshConversations = useCallback(async () => {
    const list = await api.getConversations();
    setConversations(list);
  }, []);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  async function selectConversation(c: Conversation) {
    setActive(c);
    const msgs = await api.getMessages(c.id);
    setMessages(msgs);
    if (c.unread) {
      await api.markRead(c.id);
      setConversations((prev) => prev.map((x) => (x.id === c.id ? { ...x, unread: false } : x)));
    }
  }

  /**
   * Realtime: подписываемся на INSERT в таблицу "Message".
   * Требуется один раз включить репликацию для таблицы в Supabase:
   *   Dashboard -> Database -> Replication -> "Message" -> Enable
   * (или SQL: alter publication supabase_realtime add table "Message";)
   */
  useEffect(() => {
    const channel = supabase
      .channel("messages-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "Message" },
        (payload) => {
          const newMessage = payload.new as Message;

          // Если сообщение относится к открытому сейчас диалогу — дописываем в чат
          setActive((currentActive) => {
            if (currentActive && newMessage.conversationId === currentActive.id) {
              setMessages((prev) =>
                prev.some((m) => m.id === newMessage.id) ? prev : [...prev, newMessage]
              );
            }
            return currentActive;
          });

          // В любом случае обновляем список диалогов (превью последнего сообщения, бейдж)
          refreshConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshConversations]);

  function handleSent(message: Message) {
    setMessages((prev) => [...prev, message]);
    refreshConversations();
  }

  function handleClientUpdated(updated: Conversation["client"]) {
    setActive((prev) => (prev ? { ...prev, client: updated } : prev));
    setConversations((prev) =>
      prev.map((c) => (c.clientId === updated.id ? { ...c, client: updated } : c))
    );
  }

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <ConversationList
        conversations={conversations}
        activeId={active?.id ?? null}
        onSelect={selectConversation}
      />
      <ChatWindow conversation={active} messages={messages} onSent={handleSent} />
      <ClientPanel client={active?.client ?? null} onUpdated={handleClientUpdated} />
    </div>
  );
}
