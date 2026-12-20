import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

/**
 * Lints the authored source and tests of every package.
 *
 * ESLint loads a TypeScript configuration only with an extra dependency or an unstable flag, so this file stays
 * JavaScript.
 */
export default defineConfig(
    globalIgnores(['**/dist/**', '.claude/**', '.step-build/**']),
    { ...js.configs.recommended, name: 'repository/javascript' },
    {
        name: 'repository/typescript',
        files: ['**/*.ts', '**/*.tsx'],
        extends: [tseslint.configs.recommendedTypeChecked],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        rules: {
            '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
            // Object shapes are interfaces; unions and derived types stay type aliases.
            '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
            '@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }],
            '@typescript-eslint/no-non-null-assertion': 'error',
            // Dependencies are explicit fields that their constructor assigns.
            '@typescript-eslint/parameter-properties': 'error',
            // A leading underscore marks a binding that is unused on purpose.
            '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_', argsIgnorePattern: '^_' }],
            // Only the approved logger writes to the console.
            'no-console': 'error',
        },
    },
    {
        name: 'ui/react-hooks',
        files: ['packages/ui/**/*.{ts,tsx}'],
        extends: [reactHooks.configs.flat.recommended, jsxA11y.flatConfigs.recommended],
    },
    {
        name: 'repository/logger',
        // The logger is the one approved console boundary.
        files: ['packages/foundation/src/diagnostics/console.logger.ts'],
        rules: { 'no-console': 'off' },
    },
    {
        name: 'repository/tests',
        files: ['packages/*/test/**/*.{ts,tsx}'],
        rules: {
            // Test setup functions keep their inferred shape, as the testing conventions show.
            '@typescript-eslint/explicit-function-return-type': 'off',
            // Assertions reference mocked methods without calling them.
            '@typescript-eslint/unbound-method': 'off',
        },
    },
);
