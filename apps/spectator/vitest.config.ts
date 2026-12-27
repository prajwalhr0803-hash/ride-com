import { defineConfig } from "vitest/config";

/** jsdom for component tests; pure util tests run fine in the same env. */
export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
