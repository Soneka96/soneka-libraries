import { defaultClientConditions } from 'vite';
import { configDefaults, defineConfig } from 'vitest/config';

/** Unit tests of every package, which mirror their source under each `test/` directory, and of the repository tooling. */
export default defineConfig({
    // Package subpath imports resolve to source, so tests need no build. Node tests resolve through the server
    // conditions and the jsdom tests through the client conditions.
    resolve: {
        conditions: ['source', ...defaultClientConditions],
    },
    ssr: {
        resolve: {
            conditions: ['source'],
        },
    },
    test: {
        environment: 'node',
        setupFiles: ['./vitest.setup.ts'],
        include: ['packages/*/test/**/*.test.{ts,tsx}', 'test/**/*.test.ts'],
        exclude: [...configDefaults.exclude, '**/dist/**'],
    },
});
