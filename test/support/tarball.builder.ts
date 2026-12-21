import { Buffer } from 'node:buffer';
import { gzipSync } from 'node:zlib';

/** One entry of a synthetic archive. */
export interface TarballEntry {
    /** Archive path. */
    path: string;

    /** File content. */
    content: string;

    /** Tar type flag, `0` for a regular file by default. */
    type?: string;
}

/** Writes an octal number into a header field. */
function writeOctal(header: Buffer, value: number, start: number, length: number): void {
    header.write(value.toString(8).padStart(length - 1, '0'), start, 'ascii');
}

/** Builds a gzip-compressed tar archive from the entries without touching the file system. */
export function buildTarball(entries: readonly TarballEntry[]): Buffer {
    const blocks: Buffer[] = [];
    for (const entry of entries) {
        const body: Buffer = Buffer.from(entry.content, 'utf8');
        const header: Buffer = Buffer.alloc(512);
        header.write(entry.path, 0, 'utf8');
        header.write('0000644', 100, 'ascii');
        writeOctal(header, body.length, 124, 12);
        header.write('        ', 148, 'ascii');
        header.write(entry.type ?? '0', 156, 'ascii');
        header.write('ustar\u000000', 257, 'ascii');
        const checksum: number = header.reduce((sum, byte) => sum + byte, 0);
        header.write(`${checksum.toString(8).padStart(6, '0')}\u0000 `, 148, 'ascii');
        blocks.push(header, body, Buffer.alloc((512 - (body.length % 512)) % 512));
    }
    blocks.push(Buffer.alloc(1024));

    return gzipSync(Buffer.concat(blocks));
}
