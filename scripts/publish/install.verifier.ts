import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';

import { REGISTRY_URL } from './constants.ts';
import type { NpmCommand } from './npm.command.ts';

/** Node script that resolves each export and imports every JavaScript export, with a stub for CSS Modules. */
const CHECK_SCRIPT = `
import { existsSync } from 'node:fs';
import { register } from 'node:module';
import { fileURLToPath } from 'node:url';

register('data:text/javascript,' + encodeURIComponent(
    "export async function load(url, context, next) { if (url.endsWith('.css')) { return { format: 'module', source: 'export default {};', shortCircuit: true }; } return next(url, context); }",
));
for (const specifier of JSON.parse(process.argv[2])) {
    const url = import.meta.resolve(specifier);
    if (!existsSync(fileURLToPath(url))) {
        throw new Error(specifier + ' resolves to a missing file.');
    }
    if (!url.endsWith('.css')) {
        await import(specifier);
    }
}
`;

/** Installs a packed archive into a clean directory and imports every public export. */
export class InstallVerifier {
    /** Runs npm. */
    private readonly npm: NpmCommand;

    /** Creates a verifier that installs with the given npm runner. */
    constructor(npm: NpmCommand) {
        this.npm = npm;
    }

    /** Returns the problems of installing the archive and resolving each export subpath, or an empty list. */
    public verify(input: { tarballPath: string; name: string; subpaths: readonly string[] }): string[] {
        const directory: string = mkdtempSync(join(tmpdir(), 'soneka-install-'));
        try {
            writeFileSync(
                join(directory, 'package.json'),
                JSON.stringify({ name: 'clean-install', private: true, type: 'module' }),
            );
            writeFileSync(join(directory, 'check.mjs'), CHECK_SCRIPT);
            const install = this.npm.run(
                [
                    'install',
                    input.tarballPath,
                    '--ignore-scripts',
                    '--no-audit',
                    '--no-fund',
                    '--registry',
                    REGISTRY_URL,
                ],
                directory,
            );
            if (!install.succeeded) {
                return [`Clean installation failed: ${install.output.slice(0, 1500)}`];
            }
            const specifiers: string[] = input.subpaths.map((subpath) => `${input.name}${subpath.slice(1)}`);
            const check = spawnSync(process.execPath, ['check.mjs', JSON.stringify(specifiers)], {
                cwd: directory,
                encoding: 'utf8',
                timeout: 120_000,
            });
            if (check.status !== 0) {
                return [`Installed export check failed: ${(check.stderr || String(check.error)).slice(0, 1500)}`];
            }

            return [];
        } finally {
            rmSync(directory, { recursive: true, force: true });
        }
    }
}
