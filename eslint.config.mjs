import js from '@eslint/js';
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
        files: ['**/*.ts'],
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
        },
    },
    {
        name: 'repository/tests',
        files: ['packages/*/test/**/*.ts'],
        rules: {
            // Test setup functions keep their inferred shape, as the testing conventions show.
            '@typescript-eslint/explicit-function-return-type': 'off',
            // Assertions reference mocked methods without calling them.
            '@typescript-eslint/unbound-method': 'off',
        },
    },
);
