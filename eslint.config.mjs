import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";

export default defineConfig(
  { ignores: ["**/dist/**", "**/node_modules/**", "playground/**"] },
  eslint.configs.recommended,
  tseslint.configs.recommended,
);
