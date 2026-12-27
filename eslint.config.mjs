import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";
import vitest from "@vitest/eslint-plugin";

const NO_MOCKS_MESSAGE =
  "Não utilize mocks nos testes (regra do AGENTS.md): teste contra o servidor Next.js e o PostgreSQL reais.";

const eslintConfig = defineConfig([
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    plugins: {
      js,
    },
    extends: ["js/recommended"],
  },
  ...nextVitals,
  {
    files: ["tests/**/*.{js,mjs}"],
    plugins: {
      vitest,
    },
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/no-restricted-vi-methods": [
        "error",
        {
          mock: NO_MOCKS_MESSAGE,
          doMock: NO_MOCKS_MESSAGE,
          unmock: NO_MOCKS_MESSAGE,
          doUnmock: NO_MOCKS_MESSAGE,
          importMock: NO_MOCKS_MESSAGE,
          mockObject: NO_MOCKS_MESSAGE,
          mocked: NO_MOCKS_MESSAGE,
          fn: NO_MOCKS_MESSAGE,
          spyOn: NO_MOCKS_MESSAGE,
          stubGlobal: NO_MOCKS_MESSAGE,
          stubEnv: NO_MOCKS_MESSAGE,
          clearAllMocks: NO_MOCKS_MESSAGE,
          resetAllMocks: NO_MOCKS_MESSAGE,
          restoreAllMocks: NO_MOCKS_MESSAGE,
          unstubAllGlobals: NO_MOCKS_MESSAGE,
          unstubAllEnvs: NO_MOCKS_MESSAGE,
          isMockFunction: NO_MOCKS_MESSAGE,
        },
      ],
    },
  },
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
