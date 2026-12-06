import { defineConfig } from "@playwright/test";

// Uses the system Chrome (no browser download; CEO decision G1). Local-only server on 127.0.0.1.
export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:4173",
    launchOptions: { executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] },
  },
  webServer: { command: "npm run build && npm run preview", url: "http://127.0.0.1:4173", reuseExistingServer: true, timeout: 120000 },
});
