import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { CommandResult } from '../../scripts/publish/command-result.value-object.ts';
import { NpmCommand } from '../../scripts/publish/npm.command.ts';
import { buildTarball, type TarballEntry } from './tarball.builder.ts';

/** Lists the files below a directory as paths relative to it. */
function listFiles(directory: string, prefix = ''): string[] {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory()
            ? listFiles(join(directory, entry.name), `${prefix}${entry.name}/`)
            : [`${prefix}${entry.name}`],
    );
}

/** Answers `npm run build` and `npm pack` in process, so that publication tests need no npm process. */
export class FakeNpmCommand extends NpmCommand {
    /** Succeeds for the build and packs a fixture package the way `npm pack` does with `files: ["dist"]`. */
    public override run(args: readonly string[], workingDirectory: string): CommandResult {
        if (args[0] === 'run') {
            return new CommandResult({ status: 0, stdout: '', stderr: '' });
        }
        const name: string = args[args.indexOf('--workspace') + 1] ?? '';
        const destination: string = args[args.indexOf('--pack-destination') + 1] ?? '';
        const directory: string = join(workingDirectory, 'packages', name.slice('@soneka/'.length));
        const paths: string[] = [
            'package.json',
            'README.md',
            'LICENSE',
            ...listFiles(join(directory, 'dist')).map((path) => `dist/${path}`),
        ];
        const entries: TarballEntry[] = paths.map((path) => ({
            path: `package/${path}`,
            content: readFileSync(join(directory, path), 'utf8'),
        }));
        const filename = `${name.slice(1).replace('/', '-')}-0.1.0.tgz`;
        writeFileSync(join(destination, filename), buildTarball(entries));

        return new CommandResult({ status: 0, stdout: JSON.stringify([{ filename }]), stderr: '' });
    }
}
