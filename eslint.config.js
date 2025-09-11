import { defineConfig } from "eslint/config";
import globals from "globals";

export default defineConfig([
  { files: ["**/*.{js,mjs,cjs}"] },
  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: { globals: globals.browser },
  },
  {
    ignores: ["node_modules", "build", "dist"],
  },
  {
    rules: {
      "prettier/prettier": "error",
      "no-unused-vars": "error",
      "no-undef": "error",
      "no-undef-init": "error",
      "no-unused-imports": "error",
      "no-unused-expressions": "error",
      "no-unused-labels": "error",
      "no-unused-labels": "error",
    },
  },
]);
