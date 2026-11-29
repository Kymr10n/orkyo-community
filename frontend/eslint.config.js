import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';

// ── Synced guardrail lists (saas↔community) ───────────────────────────────────
// The heavy dependency and raw-dialog imports no product file may take.
const banHeavyAndRawDialogImports = [
  {
    name: 'jspdf',
    message:
      'jspdf is heavy and foundation-owned (dynamic import in gantt-pdf-export). Do not import it in product code. See plan G3.',
  },
  {
    name: '@kymr10n/foundation/src/components/ui/dialog',
    importNames: ['Dialog', 'DialogContent'],
    message:
      'Hand-rolled dialog shell: use FormDialog / ScaffoldDialog / ConfirmDialog. Composition helpers (DialogFooter, DialogHeader, ScrollableDialogBody, …) remain allowed. Genuinely-special dialogs carry an inline eslint-disable with a reason. See foundation docs/dialog-feedback.md (G1).',
  },
];

// Data-fetching boundary: a component or page never talks to the server itself. Every query
// and mutation lives in a domain hook under src/hooks/use*.ts and the component consumes the
// hook's result. hooks/, lib/ and contexts/ are exactly where these imports belong, so the ban
// is scoped to components/ and pages/. Mirrors foundation's `banDirectDataAccess`; see
// orkyo-foundation/frontend/ARCHITECTURE.md ("Data fetching").
const banDirectDataAccess = [
  {
    name: '@tanstack/react-query',
    message:
      'A component must not call useQuery/useMutation/useQueryClient: put the query or mutation in a domain hook under src/hooks/use*.ts and consume its result. See foundation ARCHITECTURE.md ("Data fetching").',
  },
  {
    name: '@kymr10n/foundation/src/lib/core/api-client',
    message:
      'A component must not call the HTTP client: the request belongs in src/lib/api/*-api.ts, reached through a domain hook in src/hooks/. See foundation ARCHITECTURE.md ("Data fetching").',
  },
];

export default defineConfig(
  {
    ignores: [
      '**/dist/**',
      '**/coverage/**',
      '**/node_modules/**',
      '**/.tsbuild/**',
    ],
  },

  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'],
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      react: { version: 'detect' },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      // react-hooks rules enumerated one by one rather than spread from
      // `reactHooks.configs.recommended.rules`: the spread inherits whatever the installed
      // plugin considers recommended, and the 5 → 7 bump silently grew that set from 2 rules
      // to 16 (the React Compiler rules joined the preset in v6), breaking CI with findings
      // in files no commit touched. Enumerating them makes the next plugin major a diff to
      // THIS list. Mirrors foundation's eslint.config.js — keep the two in sync.
      // Preset ships exhaustive-deps, incompatible-library and unsupported-syntax at 'warn';
      // promoted to 'error' here like the rest.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/static-components': 'error',
      'react-hooks/use-memo': 'error',
      'react-hooks/preserve-manual-memoization': 'error',
      'react-hooks/incompatible-library': 'error',
      'react-hooks/immutability': 'error',
      'react-hooks/globals': 'error',
      'react-hooks/refs': 'error',
      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/error-boundaries': 'error',
      'react-hooks/purity': 'error',
      'react-hooks/set-state-in-render': 'error',
      'react-hooks/unsupported-syntax': 'error',
      'react-hooks/config': 'error',
      'react-hooks/gating': 'error',
      'react/prop-types': 'off',
      'react/display-name': 'off',
      'react/no-unescaped-entities': 'off',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      }],
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports', fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-confusing-void-expression': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/require-await': 'off',
      '@typescript-eslint/no-invalid-void-type': 'off',
      '@typescript-eslint/restrict-template-expressions': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/no-unnecessary-type-arguments': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      'no-void': 'off',
      'no-console': 'off',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },

  {
    // Declaration files frequently require index signature interfaces for
    // global augmentation (e.g. JSX.IntrinsicElements) where Record<K,V>
    // cannot be used as a drop-in replacement.
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/consistent-indexed-object-style': 'off',
    },
  },


  // ── Convention guardrails (G1 dialog/native, G3 jspdf, data-fetching boundary), synced saas↔community ──
  // Propagated from foundation's eslint.config.js at `error`. This file is byte-synced
  // saas→community (G4 manifest); per-file exemptions go INLINE in the consuming file
  // (eslint-disable with a reason), never here, so the two configs stay identical.
  // Foundation's mutation-feedback (meta) selectors are still not propagated: the products
  // declare `meta` through domain hooks under src/hooks/, which the data-fetching ban below
  // steers every component toward. See orkyo-foundation/docs/dialog-feedback.md.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { paths: banHeavyAndRawDialogImports }],
      'no-restricted-globals': ['error',
        { name: 'alert', message: 'Native alert(): use toast (sonner) or ErrorAlert. See foundation docs/dialog-feedback.md.' },
        { name: 'confirm', message: 'Native confirm(): use ConfirmDialog. See foundation docs/dialog-feedback.md.' },
        { name: 'prompt', message: 'Native prompt(): use a FormDialog. See foundation docs/dialog-feedback.md.' },
      ],
    },
  },
  // Components and pages carry the dialog ban AND the data-fetching ban.
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/pages/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [...banHeavyAndRawDialogImports, ...banDirectDataAccess],
      }],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unnecessary-condition': 'off',
      'no-console': 'off',
      // Tests may stub dialogs / native prompts freely.
      'no-restricted-imports': 'off',
      'no-restricted-globals': 'off',
    },
  },
);
