import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

/** The manifest fields of the published package that this test protects. */
interface ThemePackageManifest {
    readonly name: string;
    readonly license: string;
    readonly repository: { readonly type: string; readonly url: string };
    readonly publishConfig: { readonly access: string; readonly registry: string };
    readonly sideEffects: boolean | readonly string[];
    readonly exports: Readonly<Record<string, unknown>>;
}

/** The parsed manifest of `@soneka/theme`. */
const manifest: ThemePackageManifest = JSON.parse(
    readFileSync(resolve(import.meta.dirname, '../package.json'), 'utf8'),
) as ThemePackageManifest;

describe('Package manifest behaves correctly', () => {
    it('Package manifest marks only stylesheets as side effects so that a bundler keeps the recipes import', () => {
        expect(manifest.sideEffects).toEqual(['**/*.css']);
    });

    it('Package manifest exports the shared recipes stylesheet at its public subpath', () => {
        expect(manifest.exports['./recipes.css']).toBe('./dist/recipes.css');
    });

    it('Package manifest is published under the owner scope as a public package on the npm registry', () => {
        expect(manifest.name).toBe('@soneka/theme');
        expect(manifest.publishConfig.access).toBe('public');
        expect(manifest.publishConfig.registry).toBe('https://registry.npmjs.org/');
    });

    it('Package manifest declares MIT and the approved public source repository', () => {
        expect(manifest.license).toBe('MIT');
        expect(manifest.repository).toEqual({
            type: 'git',
            url: 'git+https://github.com/Soneka96/soneka-libraries.git',
        });
    });
});
