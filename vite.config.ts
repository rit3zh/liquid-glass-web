import workersLint from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  fmt: {
    useTabs: false,
    printWidth: 80,
    ignorePatterns: ["inspo/**", "expo-app-glass/**"],
  },
  lint: {
    extends: [workersLint],
    env: workersLint.env,
    ignorePatterns: [
      ...workersLint.ignorePatterns,
      "inspo/**",
      "expo-app-glass/**",
    ],
    options: { typeAware: true, typeCheck: true },
    overrides: [
      {
        files: ["apps/web/src/components/**", "packages/react/src/**"],
        rules: { "typescript/no-duplicate-type-constituents": "off" },
      },
      {
        files: ["apps/web/cloudflare.config.ts"],
        rules: { "import/no-namespace": "off" },
      },
      {
        files: ["apps/web/src/components/ui/**"],
        rules: { "import/consistent-type-specifier-style": "off" },
      },
      {
        files: ["apps/web/worker/**"],
        rules: {
          "no-console": ["error", { allow: ["log", "warn", "error"] }],
        },
      },
    ],
  },
});
