// frontend/src/components/ChatWindow.tsx
import { useEffect, useRef, useState } from "react";
import { Conversation, Message } from "../types";
import { api } from "../lib/api";

export function ChatWindow({
  conversation,
  messages,
  onSent,
}: {
  conversation: Conversation | null;
  messages: Message[];
  onSent: (m: Message) => void;
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted">
        Выберите диалог слева
      </div>
    );
  }

  async function handleSend() {
    if (!text.trim() || !conversation) return;
    setSending(true);
    try {
      const message = await api.sendMessage(conversation.id, text.trim());
      onSent(message);
      setText("");
    } catch (e) {
      alert("Не удалось отправить сообщение. Проверьте подключение канала.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col h-screen bg-bg">
      <div className="p-4 border-b border-border">
        <h2 className="text-text font-semibold">
          {conversation.client.name || conversation.externalName || "Без имени"}
        </h2>
        <p className="text-muted text-xs">{conversation.channel}</p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.direction === "OUT" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[70%] rounded-lg px-3 py-2 text-sm ${
                m.direction === "OUT"
                  ? "bg-pink text-bg"
                  : "bg-surface text-text border border-border"
              } ${m.status === "FAILED" ? "opacity-50 border border-red-500" : ""}`}
            >
              <p>{m.text}</p>
              {m.status === "FAILED" && (
                <p className="text-[10px] text-red-400 mt-1">не удалось отправить</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-border flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Введите сообщение…"
          className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-text text-sm outline-none focus:border-pink"
        />
        <button
          onClick={handleSend}
          disabled={sending || !text.trim()}
          className="bg-pink text-bg font-semibold px-4 py-2 rounded-lg text-sm disabled:opacity-50"
        >
          Отправить
        </button>
      </div>
    </div>
  );
}
