import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  { ignores: ["dist/**", "coverage/**"] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ["src/{core,config,data,features,world,utils}/**/*.ts"],
    ignores: ["src/features/**/ui/**", "src/core/InputManager.ts", "src/core/GameLoop.ts"],
    rules: {
      "no-restricted-globals": ["error", "document", "window", "requestAnimationFrame"],
      "no-restricted-imports": ["error", { patterns: ["**/ui/**", "**/rendering/**", "**/*.css"] }],
    },
  },
);
