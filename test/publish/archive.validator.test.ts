import { describe, expect, it } from 'vitest';

import { ArchiveValidator } from '../../scripts/publish/archive.validator.ts';
import { TarballReader } from '../../scripts/publish/tarball.reader.ts';
import { FIXTURE_LICENSE, validPackageFiles } from '../support/publish-workspace.builder.ts';
import { buildTarball } from '../support/tarball.builder.ts';

const NAME = '@soneka/alpha';
const VERSION = '0.1.0';

/** Builds an archive of the valid fixture package with file overrides, where `null` removes a file. */
function archiveWith(overrides: Record<string, string | null> = {}): Buffer {
    const files: Record<string, string> = validPackageFiles(NAME, VERSION);
    for (const [path, content] of Object.entries(overrides)) {
        if (content === null) {
            delete files[path];
        } else {
            files[path] = content;
        }
    }

    return buildTarball(Object.entries(files).map(([path, content]) => ({ path: `package/${path}`, content })));
}

/** Returns a package manifest of the valid fixture with changed fields. */
function manifestWith(changes: Record<string, unknown>): string {
    return JSON.stringify({ ...JSON.parse(validPackageFiles(NAME, VERSION)['package.json'] ?? '{}'), ...changes });
}

/** Validates an archive against the fixture identity. */
function validate(archive: Buffer): string[] {
    return new ArchiveValidator(new TarballReader(), FIXTURE_LICENSE).validate({
        archive,
        name: NAME,
        version: VERSION,
    });
}

describe('ArchiveValidator.validate() behaves correctly', () => {
    it('validate() accepts a complete archive of the expected package', () => {
        expect(validate(archiveWith())).toEqual([]);
    });

    it('validate() rejects bytes that are not an archive', () => {
        expect(validate(Buffer.from('garbage'))[0]).toContain('unreadable');
    });

    it('validate() rejects a file outside package.json, README.md, LICENSE and dist', () => {
        expect(validate(archiveWith({ 'src/index.ts': 'export {};' }))).toContain(
            'Unexpected file: package/src/index.ts',
        );
    });

    it('validate() rejects a source map, a test file and a hidden file in dist', () => {
        const problems = validate(
            archiveWith({ 'dist/index.js.map': '{}', 'dist/index.test.js': '', 'dist/.npmrc': 'x' }),
        );

        expect(problems).toEqual([
            'Forbidden file: package/dist/index.js.map',
            'Forbidden file: package/dist/index.test.js',
            'Forbidden file: package/dist/.npmrc',
        ]);
    });

    it('validate() names the file and label of a credential without repeating the secret', () => {
        const secret = `npm_${'a'.repeat(36)}`;

        const problems = validate(archiveWith({ 'dist/index.js': `export const token = '${secret}';` }));

        expect(problems).toEqual(['Sensitive content (npm token) in package/dist/index.js']);
    });

    it('validate() rejects a local machine path', () => {
        const problems = validate(archiveWith({ 'dist/index.js': '// C:\\Users\\someone\\project\n' }));

        expect(problems).toEqual(['Sensitive content (local path) in package/dist/index.js']);
    });

    it('validate() rejects a missing README and a missing LICENSE', () => {
        const problems = validate(archiveWith({ 'README.md': null, LICENSE: null }));

        expect(problems).toEqual(['LICENSE is missing.', 'README.md is missing.']);
    });

    it('validate() rejects a license with a pending marker or a different text', () => {
        const pending = 'MIT License\n\nCopyright (c) 2026 PENDING owner\n';

        const problems = validate(archiveWith({ LICENSE: pending }));

        expect(problems).toEqual([
            'LICENSE is not the MIT license with a named copyright holder.',
            'LICENSE differs from the repository LICENSE.',
        ]);
    });

    it('validate() rejects a license that is not MIT in the manifest', () => {
        const problems = validate(archiveWith({ 'package.json': manifestWith({ license: 'ISC' }) }));

        expect(problems).toEqual(['package.json license is not MIT.']);
    });

    it('validate() rejects an identity that differs from the manifest on disk', () => {
        const problems = validate(archiveWith({ 'package.json': manifestWith({ version: '9.9.9' }) }));

        expect(problems).toEqual([`package.json identity is not ${NAME}@${VERSION}.`]);
    });

    it('validate() rejects missing or mismatched public source repository metadata', () => {
        const missing = validate(archiveWith({ 'package.json': manifestWith({ repository: undefined }) }));
        const mismatched = validate(
            archiveWith({
                'package.json': manifestWith({
                    repository: { type: 'git', url: 'git+https://github.com/other/repo.git' },
                }),
            }),
        );

        const message = 'package.json repository must identify the approved public Soneka Libraries source.';
        expect(missing).toContain(message);
        expect(mismatched).toContain(message);
    });

    it('validate() rejects a publishConfig that is not public on the npm registry', () => {
        const problems = validate(
            archiveWith({ 'package.json': manifestWith({ publishConfig: { access: 'restricted' } }) }),
        );

        expect(problems).toEqual(['package.json publishConfig is not public access on the npm registry.']);
    });

    it('validate() rejects an install script and a local dependency specifier', () => {
        const problems = validate(
            archiveWith({
                'package.json': manifestWith({
                    scripts: { postinstall: 'x' },
                    dependencies: { other: 'file:../other' },
                }),
            }),
        );

        expect(problems).toEqual([
            'package.json defines the postinstall script.',
            'dependencies entry other is not a registry specifier.',
        ]);
    });

    it('validate() rejects an export target that the archive lacks', () => {
        const problems = validate(archiveWith({ 'dist/index.js': null }));

        expect(problems).toEqual(['Export ./index target ./dist/index.js is not in the archive dist.']);
    });

    it('validate() rejects a JavaScript export without a declaration', () => {
        const exportsField = { './index': './dist/index.js' };

        const problems = validate(archiveWith({ 'package.json': manifestWith({ exports: exportsField }) }));

        expect(problems).toEqual(['Export ./index has no declaration.']);
    });

    it('validate() rejects CSS side effects without a shipped stylesheet', () => {
        const problems = validate(archiveWith({ 'package.json': manifestWith({ sideEffects: ['**/*.css'] }) }));

        expect(problems).toEqual(['The package declares CSS side effects but ships no stylesheet.']);
    });

    it('validate() accepts a stylesheet export when the archive ships the stylesheet', () => {
        const exportsField = {
            './index': { types: './dist/index.d.ts', default: './dist/index.js' },
            './style.css': './dist/style.css',
        };

        const problems = validate(
            archiveWith({
                'package.json': manifestWith({ exports: exportsField, sideEffects: ['**/*.css'] }),
                'dist/style.css': 'a { color: red; }',
            }),
        );

        expect(problems).toEqual([]);
    });
});
