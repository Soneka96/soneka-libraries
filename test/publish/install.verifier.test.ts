import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { InstallVerifier } from '../../scripts/publish/install.verifier.ts';
import { NpmCommand } from '../../scripts/publish/npm.command.ts';
import { isRecord } from '../../scripts/publish/record.guard.ts';
import { buildWorkspace, validPackageFiles } from '../support/publish-workspace.builder.ts';

vi.setConfig({ testTimeout: 120_000 });

/** Packs the fixture package and returns the archive path. */
function pack(files: Record<string, string>): string {
    const root = buildWorkspace({ alpha: files });
    const destination = mkdtempSync(join(tmpdir(), 'soneka-pack-'));
    const result = new NpmCommand().run(
        ['pack', '--workspace', '@soneka/alpha', '--pack-destination', destination, '--json'],
        root,
    );
    const parsed: unknown = JSON.parse(result.stdout);
    const first: unknown = Array.isArray(parsed) ? parsed[0] : undefined;
    const filename: unknown = isRecord(first) ? first['filename'] : undefined;

    return join(destination, typeof filename === 'string' ? filename : '');
}

describe('InstallVerifier.verify() behaves correctly', () => {
    it('verify() accepts an archive whose export installs and imports', () => {
        const tarballPath = pack(validPackageFiles('@soneka/alpha', '0.1.0'));

        const problems = new InstallVerifier(new NpmCommand()).verify({
            tarballPath,
            name: '@soneka/alpha',
            subpaths: ['./index'],
        });

        expect(problems).toEqual([]);
    });

    it('verify() reports an export that throws when imported', () => {
        const tarballPath = pack({
            ...validPackageFiles('@soneka/alpha', '0.1.0'),
            'dist/index.js': "throw new Error('broken');\n",
        });

        const problems = new InstallVerifier(new NpmCommand()).verify({
            tarballPath,
            name: '@soneka/alpha',
            subpaths: ['./index'],
        });

        expect(problems[0]).toContain('Installed export check failed');
    });

    it('verify() reports an export subpath that the package does not declare', () => {
        const tarballPath = pack(validPackageFiles('@soneka/alpha', '0.1.0'));

        const problems = new InstallVerifier(new NpmCommand()).verify({
            tarballPath,
            name: '@soneka/alpha',
            subpaths: ['./missing'],
        });

        expect(problems[0]).toContain('Installed export check failed');
    });

    it('verify() reports an archive that cannot install', () => {
        const problems = new InstallVerifier(new NpmCommand()).verify({
            tarballPath: join(tmpdir(), 'absent.tgz'),
            name: '@soneka/alpha',
            subpaths: [],
        });

        expect(problems[0]).toContain('Clean installation failed');
    });
});
