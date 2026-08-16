// backend/src/server.ts
import { app } from "./app";
import { env } from "./config/env";

app.listen(env.port, () => {
  console.log(`🚀 Aggregator backend listening on port ${env.port}`);
});
