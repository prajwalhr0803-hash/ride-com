import { defineConfig } from "vitest/config";

/** jsdom so mocked react-native host elements render in component tests. */
export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["App.test.tsx", "src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
