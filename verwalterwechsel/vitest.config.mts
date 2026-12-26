import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("."),
      // "server-only" wirft außerhalb von Next.js absichtlich einen Fehler.
      "server-only": path("./tests/server-only-stub.ts"),
    },
  },
  test: { environment: "node", testTimeout: 20_000 },
});
