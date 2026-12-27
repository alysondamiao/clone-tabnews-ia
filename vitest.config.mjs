import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globalSetup: "./tests/setup/server.mjs",
    include: ["tests/**/*.test.js"],
    testTimeout: 15000,
    hookTimeout: 30000,
    expect: {
      requireAssertions: true,
    },
  },
});
