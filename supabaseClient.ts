// frontend/src/lib/supabaseClient.ts
import { createClient } from "@supabase/supabase-js";

// Anon key безопасен для фронтенда — RLS в Supabase должен ограничивать доступ
// (для MVP с одним админом можно временно оставить публичный select/insert на
// нужных таблицах, но перед реальным использованием стоит включить RLS + auth).
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
);
