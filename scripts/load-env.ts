import { existsSync } from "node:fs";

/** CLI scripts and drizzle-kit don't get Next.js env loading; mirror its local files. */
export function loadLocalEnv(): void {
  for (const file of [".env.local", ".env"]) {
    if (existsSync(file)) process.loadEnvFile(file);
  }
}
