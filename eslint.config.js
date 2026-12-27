import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/.agents/**",
      "**/dist/**",
      "**/coverage/**",
      "**/.expo/**",
      "**/android/**",
      "**/ios/**",
      "**/*.d.ts",
      "**/*.config.js",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.js", "**/*.mjs", "**/*.cjs"],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  {
    rules: {
      // Repo rule: no file exceeds 250 lines. Split by job, not by line count.
      "max-lines": ["error", { max: 250 }],
    },
  },
);
