import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { PackageManifest } from '../../scripts/publish/package-manifest.value-object.ts';

/** Writes a package directory with the manifest object and returns the directory. */
function packageDirectory(manifest: Record<string, unknown>): string {
    const directory = mkdtempSync(join(tmpdir(), 'soneka-manifest-'));
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, 'package.json'), JSON.stringify(manifest));

    return directory;
}

describe('PackageManifest.read() behaves correctly', () => {
    it('read() returns the name and version that the manifest declares', () => {
        const manifest = PackageManifest.read(packageDirectory({ name: '@soneka/alpha', version: '1.2.3' }));

        expect([manifest.name, manifest.version]).toEqual(['@soneka/alpha', '1.2.3']);
    });

    it('read() rejects a package outside the soneka scope', () => {
        expect(() => PackageManifest.read(packageDirectory({ name: '@other/alpha', version: '1.0.0' }))).toThrow(
            'scope',
        );
    });

    it('read() rejects a version that is a range or carries shell syntax', () => {
        expect(() => PackageManifest.read(packageDirectory({ name: '@soneka/alpha', version: '^1.0.0 && x' }))).toThrow(
            'exact version',
        );
    });
});

describe('PackageManifest.readExportSubpaths() behaves correctly', () => {
    it('readExportSubpaths() lists the keys of the exports map', () => {
        const directory = packageDirectory({
            name: '@soneka/alpha',
            version: '1.0.0',
            exports: { './a': './a.js', './b': './b.js' },
        });

        expect(PackageManifest.read(directory).readExportSubpaths()).toEqual(['./a', './b']);
    });
});
