import { configDefaults, defineConfig } from 'vitest/config';

/** Unit tests of every package. Each package mirrors its source under its own `test/` directory. */
export default defineConfig({
    test: {
        environment: 'node',
        include: ['packages/*/test/**/*.test.ts'],
        exclude: [...configDefaults.exclude, '**/dist/**'],
    },
});
