import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';

import { ArchiveValidator } from './archive.validator.ts';
import { InstallVerifier } from './install.verifier.ts';
import { NpmCommand } from './npm.command.ts';
import { PackageManifest } from './package-manifest.value-object.ts';
import { TarballReader } from './tarball.reader.ts';

/** Performs real archive and consumer checks without querying the registry or publishing. */
function rehearse(): void {
    const root = process.cwd();
    const npm = new NpmCommand();
    const validator = new ArchiveValidator(new TarballReader(), readFileSync(join(root, 'LICENSE'), 'utf8'));
    const installer = new InstallVerifier(npm);
    const directory = mkdtempSync(join(tmpdir(), 'soneka-rehearsal-'));
    try {
        for (const [index, manifest] of PackageManifest.readAll(root).entries()) {
            const destination = join(directory, String(index));
            mkdirSync(destination);
            const packed = npm.run(
                ['pack', '--workspace', manifest.name, '--pack-destination', destination, '--json'],
                root,
            );
            if (!packed.succeeded) {
                throw new Error(`Rehearsal failed for ${manifest.name}: pack failed. ${packed.output.slice(-1500)}`);
            }
            const result: unknown = JSON.parse(packed.stdout);
            const item: unknown = Array.isArray(result) ? result[0] : undefined;
            const filename: unknown =
                item !== null && typeof item === 'object' && 'filename' in item ? item.filename : undefined;
            if (typeof filename !== 'string' || filename.includes('/') || filename.includes('\\')) {
                throw new Error(`Rehearsal failed for ${manifest.name}: invalid pack filename.`);
            }
            const path = join(destination, filename);
            const problems = [
                ...validator.validate({
                    archive: readFileSync(path),
                    name: manifest.name,
                    version: manifest.version,
                }),
                ...installer.verify({
                    tarballPath: path,
                    name: manifest.name,
                    subpaths: manifest.readExportSubpaths(),
                }),
            ];
            if (problems.length > 0) {
                throw new Error(`Rehearsal failed for ${manifest.name}: ${problems.join(' ')}`);
            }
            process.stdout.write(
                `PASS ${manifest.name}@${manifest.version}: archive validated, clean install and exports verified.\n`,
            );
        }
        process.stdout.write('PASS: all package rehearsals passed; no packages were published.\n');
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

try {
    rehearse();
} catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
}
