import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${fromRoot("./src")}/` },
      // `server-only` throws outside Next's server bundle; tests run server code directly.
      { find: /^server-only$/, replacement: fromRoot("./src/test/server-only-stub.ts") },
    ],
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "text", "html"],
      // Feature repositories hold the public-visibility rules (published only, scheduled
      // publishing, demo flags), so they are measured; `queries.ts` and `actions.ts` are
      // Next cache/server-action wiring and need the framework runtime.
      include: [
        "src/lib/**/*.ts",
        "src/db/**/*.ts",
        "src/config/**/*.ts",
        "src/components/**/*-utils.ts",
        "src/features/**/{repository,service,handlers,links,schema}.ts",
        // Match centre rules: who may be named, the upcoming/results split, tables, structured data.
        "src/features/fixtures/{match-detail,standings,presentation,fixture-filters,structured-data}.ts",
        // Applications: the reference families quote, and emails that must carry no personal data.
        "src/features/recruitment/{reference,emails}.ts",
        // Contact and partnership enquiries: references, choices kept in step with the enums, and emails without personal data.
        "src/features/enquiries/{reference,emails,options}.ts",
        // News and media: what goes live, video embeds, safe Markdown, paging, sharing, structured data and the club photo library.
        "src/features/news/{article-detail,presentation,markdown,structured-data}.ts",
        "src/features/media/{video,presentation,gallery-filters,club-library}.ts",
        "src/content/gallery-categories.ts",
      ],
      // fonts/utils/cache-life are framework wiring; motion holds animation timing constants only.
      exclude: [
        "src/**/*.test.ts",
        "src/test/**",
        "src/lib/fonts.ts",
        "src/lib/utils.ts",
        "src/lib/motion.ts",
        "src/lib/cache-life.ts",
      ],
      thresholds: { lines: 80, functions: 80, statements: 80, branches: 75 },
    },
  },
});
