import { Buffer } from 'node:buffer';
import { gunzipSync } from 'node:zlib';

/** Size in bytes of one tar block. */
const BLOCK_SIZE = 512;

/** Reads the regular files of a gzip-compressed tar archive. */
export class TarballReader {
    /**
     * Returns the file contents keyed by archive path.
     * Throws when the archive is truncated or holds an entry that is not a regular file or directory.
     */
    public read(archive: Buffer): Map<string, Buffer> {
        const tar: Buffer = gunzipSync(archive);
        const files = new Map<string, Buffer>();
        let offset = 0;
        let extendedPath: string | null = null;

        while (offset + BLOCK_SIZE <= tar.length) {
            const header: Buffer = tar.subarray(offset, offset + BLOCK_SIZE);
            if (header.every((byte) => byte === 0)) {
                break;
            }
            const size: number = parseInt(this.readText(header, 124, 12).trim() || '0', 8);
            if (Number.isNaN(size)) {
                throw new Error('Archive holds an invalid entry size.');
            }
            const type: string = String.fromCharCode(header[156] ?? 0);
            const bodyStart: number = offset + BLOCK_SIZE;
            const body: Buffer = tar.subarray(bodyStart, bodyStart + size);
            if (body.length < size) {
                throw new Error('Archive is truncated.');
            }
            offset = bodyStart + Math.ceil(size / BLOCK_SIZE) * BLOCK_SIZE;

            if (type === 'x') {
                extendedPath = this.readExtendedPath(body) ?? extendedPath;
                continue;
            }
            if (type === 'g') {
                continue;
            }
            const prefix: string = this.readText(header, 345, 155);
            const name: string = this.readText(header, 0, 100);
            const path: string = extendedPath ?? (prefix === '' ? name : `${prefix}/${name}`);
            extendedPath = null;
            if (type === '5') {
                continue;
            }
            if (type !== '0' && type !== '\0') {
                throw new Error(`Entry ${path} is not a regular file.`);
            }
            files.set(path, Buffer.from(body));
        }

        return files;
    }

    /** Reads a null-terminated text field of a tar header. */
    private readText(header: Buffer, start: number, length: number): string {
        const field: Buffer = header.subarray(start, start + length);
        const end: number = field.indexOf(0);

        return field.subarray(0, end === -1 ? length : end).toString('utf8');
    }

    /** Reads the `path` record of an extended header, or `null` when it holds none. */
    private readExtendedPath(body: Buffer): string | null {
        let position = 0;
        while (position < body.length) {
            const space: number = body.indexOf(0x20, position);
            const length: number = parseInt(body.subarray(position, space).toString('utf8'), 10);
            if (space === -1 || Number.isNaN(length) || length <= 0) {
                return null;
            }
            const record: string = body.subarray(space + 1, position + length - 1).toString('utf8');
            if (record.startsWith('path=')) {
                return record.slice('path='.length);
            }
            position += length;
        }

        return null;
    }
}
