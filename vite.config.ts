import { defineConfig, lazyPlugins } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";
import { devtools } from "@tanstack/devtools-vite";
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { msw } from "msw/vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const config = defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["src/integrations/paraglide/**", "src/routeTree.gen.ts"],
  },
  lint: {
    plugins: [
      "unicorn",
      "typescript",
      "oxc",
      "react",
      "eslint",
      "import",
      "react-perf",
      "jsx-a11y",
      "node",
      "promise",
      "vitest",
    ],
    jsPlugins: [
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      "@e18e/eslint-plugin",
      "eslint-plugin-better-tailwindcss",
    ],
    settings: {
      "better-tailwindcss": {
        entryPoint: "./src/styles.css",
      },
    },
    rules: {
      "better-tailwindcss/enforce-canonical-classes": "error",
      "better-tailwindcss/enforce-consistent-class-order": "error",
      "better-tailwindcss/enforce-consistent-line-wrapping": [
        "error",
        { printWidth: 100, strictness: "loose" },
      ],
      "better-tailwindcss/no-concatenated-classes": "error",
      "better-tailwindcss/no-conflicting-classes": "error",
      "better-tailwindcss/no-deprecated-classes": "error",
      "better-tailwindcss/no-duplicate-classes": "error",
      "better-tailwindcss/no-unknown-classes": "error",
      "better-tailwindcss/no-unnecessary-whitespace": "error",
      "vite-plus/prefer-vite-plus-imports": "error",
      "typescript/no-deprecated": "error",
      "e18e/prefer-array-at": "error",
      "e18e/prefer-array-fill": "error",
      "e18e/prefer-includes": "error",
      "e18e/prefer-array-to-reversed": "error",
      "e18e/prefer-array-to-sorted": "error",
      "e18e/prefer-array-to-spliced": "error",
      "e18e/prefer-nullish-coalescing": "error",
      "e18e/prefer-object-has-own": "error",
      "e18e/prefer-spread-syntax": "error",
      "e18e/prefer-url-canparse": "error",
      "e18e/ban-dependencies": "error",
      "e18e/prefer-array-from-map": "error",
      "e18e/prefer-timer-args": "error",
      "e18e/prefer-date-now": "error",
      "e18e/prefer-regex-test": "error",
      "e18e/prefer-array-some": "error",
      "e18e/prefer-static-regex": "error",
      "e18e/prefer-string-fromcharcode": "error",
    },
    overrides: [
      {
        files: ["src/**/*.test.{ts,tsx}", "src/test/**/*.{ts,tsx}"],
        plugins: ["vitest"],
        rules: {
          "vitest/consistent-test-it": ["error", { fn: "it" }],
          "vitest/no-disabled-tests": "error",
          "vitest/no-focused-tests": "error",
          "vitest/valid-expect": "error",
        },
      },
    ],
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [{ browser: "chromium" }],
    },
  },
  optimizeDeps: {
    include: ["@base-ui/react/toast", "axe-core"],
  },
  resolve: { tsconfigPaths: true },
  plugins: lazyPlugins(() => [
    paraglideVitePlugin({
      project: "./project.inlang",
      outdir: "./src/integrations/paraglide",
      outputStructure: "message-modules",
      cookieName: "PARAGLIDE_LOCALE",
      strategy: ["url", "cookie", "preferredLanguage", "baseLocale"],
      trailingSlash: "never",
      emitTsDeclarations: true,
    }),
    devtools(),
    msw(),
    tailwindcss(),
    tanstackStart(),
    viteReact({ compiler: true }),
  ]),
});

export default config;
