import { defineConfig } from "@playwright/test";

// The app is static, so the tests open index.html directly from disk.
// Set PW_CHANNEL=msedge or PW_CHANNEL=chrome to use an installed browser.
export default defineConfig({
  testDir: "test",
  fullyParallel: true,
  use: { channel: process.env.PW_CHANNEL || undefined },
});
