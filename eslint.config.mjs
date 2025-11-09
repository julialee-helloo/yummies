import { defineConfig, globalIgnores } from "eslint/config";
import coreWebVitals from "eslint-config-next/core-web-vitals.js";
import typescriptConfig from "eslint-config-next/typescript.js";

const eslintConfig = defineConfig([
  ...coreWebVitals,
  ...typescriptConfig,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
