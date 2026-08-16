// frontend/src/components/ClientPanel.tsx
import { useEffect, useState } from "react";
import { Client } from "../types";
import { api } from "../lib/api";

export function ClientPanel({
  client,
  onUpdated,
}: {
  client: Client | null;
  onUpdated: (c: Client) => void;
}) {
  const [form, setForm] = useState<Partial<Client>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (client) {
      setForm({
        name: client.name ?? "",
        phone: client.phone ?? "",
        carMake: client.carMake ?? "",
        carModel: client.carModel ?? "",
        notes: client.notes ?? "",
      });
    }
  }, [client?.id]);

  if (!client) {
    return <div className="w-80 shrink-0 border-l border-border bg-bg h-screen" />;
  }

  async function handleSave() {
    if (!client) return;
    setSaving(true);
    try {
      const updated = await api.updateClient(client.id, form);
      onUpdated(updated);
    } finally {
      setSaving(false);
    }
  }

  const field = (
    key: keyof Client,
    label: string,
    placeholder = ""
  ) => (
    <div className="mb-3">
      <label className="text-[11px] uppercase text-muted tracking-wide block mb-1">{label}</label>
      <input
        value={(form[key] as string) ?? ""}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-text text-sm outline-none focus:border-pink"
      />
    </div>
  );

  return (
    <div className="w-80 shrink-0 border-l border-border bg-bg h-screen overflow-y-auto p-4">
      <h3 className="text-text font-semibold mb-4">Карточка клиента</h3>

      {field("name", "Имя")}
      {field("phone", "Телефон")}
      {field("carMake", "Марка авто", "BMW")}
      {field("carModel", "Модель авто", "5 серия")}

      <div className="mb-3">
        <label className="text-[11px] uppercase text-muted tracking-wide block mb-1">Заметки</label>
        <textarea
          value={form.notes ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          placeholder="Интересуется оклейкой плёнкой…"
          rows={4}
          className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-text text-sm outline-none focus:border-pink resize-none"
        />
      </div>

      <p className="text-[11px] text-muted mb-4">
        Первое обращение: {new Date(client.firstContactAt).toLocaleDateString("ru-RU")}
      </p>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-pink text-bg font-semibold py-2 rounded-lg text-sm disabled:opacity-50"
      >
        {saving ? "Сохраняю…" : "Сохранить"}
      </button>
    </div>
  );
}
