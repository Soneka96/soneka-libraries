import { Buffer } from 'node:buffer';

import { describe, expect, it } from 'vitest';

import { TarballReader } from '../../scripts/publish/tarball.reader.ts';
import { buildTarball } from '../support/tarball.builder.ts';

describe('TarballReader.read() behaves correctly', () => {
    it('read() returns the content of each regular file by path', () => {
        const archive = buildTarball([
            { path: 'package/a.txt', content: 'alpha' },
            { path: 'package/dist/b.txt', content: 'beta' },
        ]);

        const files = new TarballReader().read(archive);

        expect(files.get('package/a.txt')?.toString('utf8')).toBe('alpha');
        expect(files.get('package/dist/b.txt')?.toString('utf8')).toBe('beta');
    });

    it('read() rejects a symbolic link entry', () => {
        const archive = buildTarball([{ path: 'package/link', content: '', type: '2' }]);

        expect(() => new TarballReader().read(archive)).toThrow('not a regular file');
    });

    it('read() rejects data that is not a gzip archive', () => {
        expect(() => new TarballReader().read(Buffer.from('not an archive'))).toThrow();
    });
});
