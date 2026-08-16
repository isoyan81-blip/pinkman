// backend/src/config/env.ts
import "dotenv/config";

function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (v === undefined) {
    // Не бросаем на этапе импорта модулей, которые ещё не используются
    // (например TikTok на старте MVP) — но предупреждаем в консоль.
    console.warn(`[env] ${name} is not set`);
    return "";
  }
  return v;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),

  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? "",

  greenApiInstanceId: process.env.GREEN_API_INSTANCE_ID ?? "",
  greenApiToken: process.env.GREEN_API_TOKEN ?? "",

  metaPageAccessToken: process.env.META_PAGE_ACCESS_TOKEN ?? "",
  metaVerifyToken: process.env.META_VERIFY_TOKEN ?? "changeme",

  corsOrigin: process.env.CORS_ORIGIN ?? "*",
};
