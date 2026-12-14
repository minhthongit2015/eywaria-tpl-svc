import { defineConfig } from 'vitest/config';

/**
 * The repository's one test entry: `vitest run` here runs every suite, each under its own config
 * (`environment`, `include`, timeouts), and a run can be sharded or narrowed to files the way any
 * single vitest run can - which is what `devhub ci` and `smart-run:unit-test` rely on.
 */
export default defineConfig({
  test: {
    projects: ['backend/test', 'frontend/test'],
  },
});
