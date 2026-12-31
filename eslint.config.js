import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist', 'artifacts', 'handoff', 'node_modules'],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  {
    // Enforce SpaceRepository abstraction boundary in UI components
    files: ['src/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'localStorage',
          message:
            'UI components must not access localStorage directly. Use src/data/useSpaceData.ts instead.',
        },
        {
          name: 'sessionStorage',
          message:
            'UI components must not access sessionStorage directly. Use src/data/useSpaceData.ts instead.',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/repository.mock*', '**/repository', '**/repository.ts', '../data/repository*'],
              message:
                'UI components must not import repository implementations directly. Use src/data/useSpaceData.ts instead.',
            },
            {
              group: ['spaces-sdk', 'spaces-sdk/*', '@meta/spaces-sdk*'],
              message:
                'UI components must not import spaces-sdk directly. Keep SDK usage inside src/data/.',
            },
            {
              group: ['**/dev/*', '../dev/*'],
              message:
                'UI components must not depend on local dev harness code.',
            },
          ],
        },
      ],
    },
  },
);
