import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    languageOptions: {
      parserOptions: {
        // The files no package tsconfig `include`s: this config, the root
        // `vitest.config.mjs` (both matched by `*.mjs`) and the backend runtime's tsup config. Every `vite.config.ts` and `vitest.config.ts` is already
        // claimed by its own package tsconfig and must NOT be listed — `projectService`
        // rejects a file claimed twice. The path is `backend/runtime/...`, not
        // `packages/runtime/...`: a scope folder replaces `packages/`, it does not nest
        // with it.
        projectService: {
          allowDefaultProject: ['*.mjs', 'backend/runtime/tsup.config.ts'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  { ignores: ['**/dist/**', '**/node_modules/**'] },
);
