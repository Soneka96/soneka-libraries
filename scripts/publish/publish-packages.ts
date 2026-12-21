import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

import { ArchiveValidator } from './archive.validator.ts';
import { InstallVerifier } from './install.verifier.ts';
import { NpmCommand } from './npm.command.ts';
import { NpmRegistry } from './npm.registry.ts';
import { PackagePublisher } from './package-publisher.ts';
import { PublishEnvironmentGuard } from './publish-environment.guard.ts';
import { TarballReader } from './tarball.reader.ts';

/**
 * Entry point of the publication workflow.
 * `guard` verifies that GitHub Actions started the run from `main` by the repository owner.
 * `publish` also publishes every unpublished package version and exits with status 1 when any package fails.
 */
async function main(command: string | undefined): Promise<void> {
    new PublishEnvironmentGuard().assert(process.env);
    if (command === 'guard') {
        return;
    }
    if (command !== 'publish') {
        throw new Error('Usage: publish-packages.ts guard|publish');
    }

    const root: string = process.cwd();
    const npm = new NpmCommand();
    const publisher = new PackagePublisher({
        registry: new NpmRegistry(npm, root),
        npm,
        validator: new ArchiveValidator(new TarballReader(), readFileSync(join(root, 'LICENSE'), 'utf8')),
        installVerifier: new InstallVerifier(npm),
        root,
    });
    const report = await publisher.publishAll();

    process.stdout.write(`${report.render()}\n`);
    const summaryPath: string | undefined = process.env['GITHUB_STEP_SUMMARY'];
    if (summaryPath !== undefined) {
        appendFileSync(summaryPath, `${report.render()}\n`);
    }
    process.exitCode = report.hasFailures ? 1 : 0;
}

main(process.argv[2]).catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
});
