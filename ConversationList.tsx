// frontend/src/components/ConversationList.tsx
import { Conversation, ChannelType } from "../types";

const CHANNEL_ICON: Record<ChannelType, string> = {
  TELEGRAM: "✈️",
  WHATSAPP: "🟢",
  INSTAGRAM: "📸",
  TIKTOK: "🎵",
};

const CHANNEL_LABEL: Record<ChannelType, string> = {
  TELEGRAM: "Telegram",
  WHATSAPP: "WhatsApp",
  INSTAGRAM: "Instagram",
  TIKTOK: "TikTok",
};

export function ConversationList({
  conversations,
  activeId,
  onSelect,
}: {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (c: Conversation) => void;
}) {
  return (
    <div className="w-80 shrink-0 border-r border-border bg-bg h-screen overflow-y-auto">
      <div className="p-4 border-b border-border">
        <h1 className="text-text font-bold text-lg">
          Pink<span className="text-pink">man</span>
        </h1>
        <p className="text-muted text-xs">Единое окно сообщений</p>
      </div>

      {conversations.length === 0 && (
        <p className="text-muted text-sm p-4">Пока нет ни одного диалога</p>
      )}

      {conversations.map((c) => {
        const preview = c.messages[0];
        const isActive = c.id === activeId;
        return (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            className={`w-full text-left px-4 py-3 border-b border-border flex gap-3 items-start hover:bg-surface transition-colors ${
              isActive ? "bg-surface" : ""
            }`}
          >
            <div className="text-xl leading-none mt-0.5" title={CHANNEL_LABEL[c.channel]}>
              {CHANNEL_ICON[c.channel]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-text text-sm font-semibold truncate">
                  {c.client.name || c.externalName || "Без имени"}
                </span>
                {c.unread && <span className="w-2 h-2 rounded-full bg-pink shrink-0" />}
              </div>
              <p className="text-muted text-xs truncate mt-0.5">
                {preview ? preview.text : "Нет сообщений"}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
