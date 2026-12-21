import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { PACKAGE_SCOPE } from './constants.ts';
import { isRecord } from './record.guard.ts';

/** Package names that a publication accepts. */
const NAME_PATTERN = /^@soneka\/[a-z0-9][a-z0-9-]*$/;

/** Versions that a publication accepts, without build metadata. */
const VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/** Holds the identity of one workspace package as its manifest declares it. */
export class PackageManifest {
    /** Scoped package name. */
    public readonly name: string;

    /** Exact package version. */
    public readonly version: string;

    /** Absolute directory of the package. */
    public readonly directory: string;

    /** Creates a manifest identity. */
    constructor(input: { name: string; version: string; directory: string }) {
        this.name = input.name;
        this.version = input.version;
        this.directory = input.directory;
    }

    /** Reads the identity from the `package.json` of a package directory and rejects a name or version that is not approved. */
    public static read(directory: string): PackageManifest {
        const parsed: unknown = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
        const name: unknown = isRecord(parsed) ? parsed['name'] : undefined;
        const version: unknown = isRecord(parsed) ? parsed['version'] : undefined;
        if (typeof name !== 'string' || !NAME_PATTERN.test(name)) {
            throw new Error(`${directory} does not declare a package name in the ${PACKAGE_SCOPE} scope.`);
        }
        if (typeof version !== 'string' || !VERSION_PATTERN.test(version)) {
            throw new Error(`${name} does not declare an exact version.`);
        }

        return new PackageManifest({ name, version, directory });
    }

    /** Reads every package below `<root>/packages` in directory name order. */
    public static readAll(root: string): PackageManifest[] {
        const packagesDirectory: string = join(root, 'packages');

        return readdirSync(packagesDirectory, { withFileTypes: true })
            .filter((entry) => entry.isDirectory())
            .map((entry) => entry.name)
            .sort()
            .map((name) => PackageManifest.read(join(packagesDirectory, name)));
    }

    /** Reads the export subpaths of the package manifest on disk. */
    public readExportSubpaths(): string[] {
        const parsed: unknown = JSON.parse(readFileSync(join(this.directory, 'package.json'), 'utf8'));
        const exports: unknown = isRecord(parsed) ? parsed['exports'] : undefined;

        return isRecord(exports) ? Object.keys(exports) : [];
    }
}
