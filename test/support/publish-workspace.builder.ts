import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/** License text that every fixture package and the fixture repository share. */
export const FIXTURE_LICENSE = 'MIT License\n\nCopyright (c) 2026 Fixture Holder\n\nPermission is hereby granted.\n';

/** Files that a valid fixture package ships, keyed by path relative to the package directory. */
export function validPackageFiles(name: string, version: string): Record<string, string> {
    return {
        'package.json': JSON.stringify({
            name,
            version,
            license: 'MIT',
            repository: { type: 'git', url: 'git+https://github.com/Soneka96/soneka-libraries.git' },
            type: 'module',
            sideEffects: false,
            engines: { node: '>=22.22.0' },
            exports: { './index': { types: './dist/index.d.ts', default: './dist/index.js' } },
            files: ['dist'],
            publishConfig: { access: 'public', registry: 'https://registry.npmjs.org/' },
        }),
        'README.md': `# ${name}\n`,
        LICENSE: FIXTURE_LICENSE,
        'dist/index.js': 'export const value = 1;\n',
        'dist/index.d.ts': 'export declare const value = 1;\n',
    };
}

/** Writes a workspace repository with one package per name into a new temporary directory and returns its root. */
export function buildWorkspace(packages: Record<string, Record<string, string>>): string {
    const root: string = mkdtempSync(join(tmpdir(), 'soneka-fixture-'));
    const files: Record<string, string> = {
        'package.json': JSON.stringify({
            name: 'fixture',
            private: true,
            workspaces: ['packages/*'],
            scripts: { build: 'node --version' },
        }),
        LICENSE: FIXTURE_LICENSE,
    };
    for (const [directory, packageFiles] of Object.entries(packages)) {
        for (const [path, content] of Object.entries(packageFiles)) {
            files[`packages/${directory}/${path}`] = content;
        }
    }
    for (const [path, content] of Object.entries(files)) {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), content);
    }

    return root;
}
