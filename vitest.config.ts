import { configDefaults, defineConfig } from 'vitest/config';

/** Unit tests of every package. Each package mirrors its source under its own `test/` directory. */
export default defineConfig({
    // Package subpath imports resolve to source, so tests need no build.
    ssr: {
        resolve: {
            conditions: ['source'],
        },
    },
    test: {
        environment: 'node',
        include: ['packages/*/test/**/*.test.ts'],
        exclude: [...configDefaults.exclude, '**/dist/**'],
    },
});
