import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'warn',
      'no-debugger': 'warn',
      'eqeqeq': 'error',
      'curly': 'error',
    },
  },
  {
    ignores: ['dist/**', 'node_modules/**', '**/*.config.{js,ts}', 'supabase/**'],
  }
];
