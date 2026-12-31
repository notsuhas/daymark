import { defineConfig } from "vite-plus";

// Formatting, lint and types for the whole workspace. The site is built by apps/web/vite.config.ts.
export default defineConfig({
  fmt: {
    ignorePatterns: ["**/*.gen.ts", "**/*.d.ts", "**/.cloudflare/**"],
  },
  lint: {
    plugins: ["typescript", "import", "react", "oxc", "unicorn"],
    jsPlugins: [
      "./tools/lint.config.ts",
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
    ignorePatterns: ["**/*.gen.ts", "**/*.d.ts", "**/.cloudflare/**"],
    rules: {
      "max-lines": ["error", 250],
      complexity: ["error", 20],
      "typescript/no-explicit-any": "error",
      "typescript/no-unsafe-type-assertion": "error",
      "import/no-default-export": "error",
      "import/no-cycle": "error",
      "import/newline-after-import": "error",
      "daymark/conventions": "error",
      // Text belongs in the content folder, where it can be translated.
      "react/jsx-no-literals": "error",
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    overrides: [
      {
        files: ["**/*.config.*", "apps/web/src/worker/index.ts"],
        rules: {
          "import/no-default-export": "off",
        },
      },
      {
        files: ["packages/core/**/*"],
        rules: {
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                "**/apps/**",
                "@daymark/web",
                "@daymark/web/**",
                "react",
                "react/**",
                "node:*",
                "cloudflare:*",
              ],
            },
          ],
        },
      },
      {
        files: [
          "packages/core/src/testing/**/*",
          "packages/core/**/__tests__/**/*",
          "packages/core/scripts/**/*",
        ],
        rules: {
          "no-restricted-imports": "off",
        },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
});
