# Мессенджер-агрегатор для детейлинг-студии — MVP

Единое окно администратора: Telegram, WhatsApp (Green API), Instagram Direct (Meta Graph API),
TikTok (заглушка). Backend — Node.js/TypeScript/Express + Prisma. БД и Realtime — Supabase
(PostgreSQL). Frontend — React + TypeScript + Tailwind.

## Архитектура

```
Telegram/WA/IG/TikTok
        │  webhook (POST)
        ▼
backend/src/routes/webhooks.ts  ──►  channels/*.ts (parseIncoming)
        │
        ▼
services/clientService.ts   — найти/создать клиента (по телефону или по паре channel+externalId)
        │
        ▼
services/conversationService.ts — найти/создать диалог
        │
        ▼
services/messageService.ts  — сохранить сообщение в Postgres (Supabase)
        │
        ▼
Supabase Realtime (postgres_changes на таблице Message)
        │
        ▼
frontend (App.tsx) — подписан на Realtime, обновляет чат мгновенно, без polling
```

Исходящие сообщения идут в обратную сторону: `POST /api/messages/send` →
`channels/*.ts` → HTTP-вызов конкретной платформы (Telegram Bot API / Green API /
Meta Graph API) → сохранение в БД как `OUT`.

## Структура проекта

```
backend/
  prisma/schema.prisma      — модели Client, Conversation, Message, ChannelConfig
  src/channels/             — по адаптеру на канал + общий интерфейс ChannelAdapter
  src/services/             — бизнес-логика (find-or-create клиент/диалог, сообщения)
  src/routes/                — webhooks.ts (входящие), messages.ts + clients.ts (API для UI)
frontend/
  src/components/            — ConversationList / ChatWindow / ClientPanel
  src/App.tsx                — три колонки + подписка на Supabase Realtime
```

---

## 1. Настройка Supabase

1. Создать проект на supabase.com (бесплатный tier достаточен для MVP).
2. Взять `DATABASE_URL` (Project Settings → Database → Connection string → **Transaction
   pooler**, порт 6543 — важно для serverless/Render free tier).
3. Взять `SUPABASE_URL` и `anon` ключ (Project Settings → API) — для фронтенда.
4. Применить схему:
   ```bash
   cd backend
   cp .env.example .env   # заполнить DATABASE_URL
   npm install
   npx prisma migrate dev --name init
   ```
5. **Включить Realtime** для таблицы `Message` (без этого чат не будет обновляться
   мгновенно):
   - Dashboard → Database → Replication → найти таблицу `Message` → включить.
   - Либо SQL-редактором:
     ```sql
     alter publication supabase_realtime add table "Message";
     ```

---

## 2. Настройка каналов и вебхуков

Backend должен быть уже задеплоен и доступен по HTTPS (см. раздел «Деплой» ниже) —
все платформы требуют публичный HTTPS-адрес для вебхука, `localhost` не подойдёт
(для локальной разработки используйте ngrok: `ngrok http 4000`).

### Telegram
1. Написать [@BotFather](https://t.me/BotFather) → `/newbot` → получить `TELEGRAM_BOT_TOKEN`.
2. Прописать в `.env` backend.
3. Зарегистрировать вебхук (один раз, после деплоя):
   ```bash
   curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
        -d "url=https://<your-backend>/webhooks/telegram"
   ```

### WhatsApp (Green API)
1. Зарегистрироваться на green-api.com, создать инстанс, привязать номер WhatsApp
   (сканирование QR в личном кабинете).
2. В настройках инстанса указать **Webhook URL**: `https://<your-backend>/webhooks/whatsapp`,
   включить «Incoming messages webhook».
3. `GREEN_API_INSTANCE_ID` и `GREEN_API_TOKEN` — из личного кабинета, в `.env`.

> Если вместо Green API используется Ultramsg — формат вебхука другой. Заведите
> `channels/ultramsg.ts` по образцу `channels/whatsapp.ts`, реализуя тот же интерфейс
> `ChannelAdapter`, и подключите в `channels/index.ts`.

### Instagram Direct (Meta Graph API)
1. Создать приложение на developers.facebook.com (тип Business), привязать Facebook-страницу
   и подключённый к ней Instagram-аккаунт (профессиональный).
2. В разделе **Webhooks** подписаться на объект `Instagram`, поле `messages`.
   - Callback URL: `https://<your-backend>/webhooks/instagram`
   - Verify Token: то же значение, что в `META_VERIFY_TOKEN` в `.env` — Meta сама пришлёт
     `GET`-запрос, наш `verifyWebhook()` в `channels/instagram.ts` подтвердит его автоматически.
3. Получить Page Access Token (права `instagram_manage_messages`) → `META_PAGE_ACCESS_TOKEN`.

### TikTok
На данный момент TikTok Business Messaging API выдаётся по отдельному согласованию.
`channels/tiktok.ts` — рабочий каркас (реализует интерфейс `ChannelAdapter`, канал уже
виден в БД и UI); как только будет доступ — нужно реализовать `parseIncoming` и
`sendMessage` под реальный формат API TikTok.

---

## 3. Деплой (бесплатные сервисы)

### Backend → Render
1. New → Web Service → подключить репозиторий, Root Directory: `backend`.
2. Build Command: `npm install && npm run build`
3. Start Command: `npm start`
4. Добавить переменные окружения из `.env.example` (Environment → Add Environment Variable).
5. После первого деплоя выполнить миграции (Render Shell или локально с тем же
   `DATABASE_URL`): `npx prisma migrate deploy`.

### Frontend → Vercel
1. New Project → импортировать репозиторий, Root Directory: `frontend`.
2. Framework Preset: Vite.
3. Добавить Environment Variables из `frontend/.env.example`
   (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE` — с адресом вашего Render-сервиса).
4. Deploy.

---

## 4. Локальный запуск

```bash
# backend
cd backend
cp .env.example .env      # заполнить
npm install
npx prisma migrate dev
npm run dev                # http://localhost:4000

# frontend (в отдельном терминале)
cd frontend
cp .env.example .env.local  # заполнить
npm install
npm run dev                 # http://localhost:5173
```

Для локального тестирования вебхуков используйте `ngrok http 4000` и подставляйте
получившийся `https://xxxx.ngrok.app/webhooks/...` в настройки каждой платформы.

---

## Что дальше (за пределами MVP)

- Аутентификация администратора (сейчас — открытый доступ, одна роль).
- Supabase RLS-политики на таблицы (сейчас anon-ключ фронтенда предполагает
  максимально простую настройку доступа для одного пользователя).
- Вложения (фото/голосовые) — сейчас обрабатывается только текст.
- Очередь/ретраи для исходящих сообщений при сбое канала.
