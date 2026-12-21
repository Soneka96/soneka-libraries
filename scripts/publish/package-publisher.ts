import type { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import type { ArchiveValidator } from './archive.validator.ts';
import type { CommandResult } from './command-result.value-object.ts';
import { DEFAULT_VERIFICATION_ATTEMPTS, DEFAULT_VERIFICATION_DELAY_MS } from './constants.ts';
import type { IRegistry } from './i_registry.ts';
import type { InstallVerifier } from './install.verifier.ts';
import type { NpmCommand } from './npm.command.ts';
import { PackageManifest } from './package-manifest.value-object.ts';
import { PublishReport } from './publish-report.ts';
import { PublishResult, type PublishStatus } from './publish-result.value-object.ts';
import { isRecord } from './record.guard.ts';
import { RegistryError } from './registry.error.ts';

/** A packed archive that is ready for validation. */
interface PackedArchive {
    /** Absolute path of the archive. */
    path: string;

    /** Archive bytes. */
    bytes: Buffer;
}

/** Decides which packages to publish, validates each archive and publishes only validated, unpublished versions. */
export class PackagePublisher {
    /** Reads and writes the registry. */
    private readonly registry: IRegistry;

    /** Runs build and pack. */
    private readonly npm: NpmCommand;

    /** Validates archive contents and metadata. */
    private readonly validator: ArchiveValidator;

    /** Installs archives into a clean directory. */
    private readonly installVerifier: InstallVerifier;

    /** Repository root. */
    private readonly root: string;

    /** Registry reads that confirm a publication. */
    private readonly verificationAttempts: number;

    /** Milliseconds between registry reads that confirm a publication. */
    private readonly verificationDelayMs: number;

    /** Creates a publisher for the repository at the root. */
    constructor(input: {
        registry: IRegistry;
        npm: NpmCommand;
        validator: ArchiveValidator;
        installVerifier: InstallVerifier;
        root: string;
        verificationAttempts?: number;
        verificationDelayMs?: number;
    }) {
        this.registry = input.registry;
        this.npm = input.npm;
        this.validator = input.validator;
        this.installVerifier = input.installVerifier;
        this.root = input.root;
        this.verificationAttempts = input.verificationAttempts ?? DEFAULT_VERIFICATION_ATTEMPTS;
        this.verificationDelayMs = input.verificationDelayMs ?? DEFAULT_VERIFICATION_DELAY_MS;
    }

    /**
     * Publishes every unpublished package version after all of them pass validation.
     * Returns a report that never omits a package: an unattempted package appears as failed.
     */
    public async publishAll(): Promise<PublishReport> {
        const manifests: PackageManifest[] = PackageManifest.readAll(this.root);
        const results = new Map<string, PublishResult>();

        const unpublished: PackageManifest[] = [];
        for (const manifest of manifests) {
            try {
                if (this.registry.view(manifest.name, manifest.version) === 'published') {
                    results.set(manifest.name, this.result(manifest, 'skipped', 'The version is already published.'));
                } else {
                    unpublished.push(manifest);
                }
            } catch (error) {
                results.set(
                    manifest.name,
                    this.result(manifest, 'failed', `Registry check failed. ${describe(error)}`),
                );

                return this.finish(manifests, results, 'Not attempted because the registry check failed.');
            }
        }
        if (unpublished.length === 0) {
            return this.finish(manifests, results, '');
        }

        const workDirectory: string = mkdtempSync(join(tmpdir(), 'soneka-publish-'));
        try {
            const build: CommandResult = this.npm.run(['run', 'build'], this.root);
            if (!build.succeeded) {
                for (const manifest of unpublished) {
                    results.set(
                        manifest.name,
                        this.result(manifest, 'failed', `Build failed. ${build.output.slice(-1500)}`),
                    );
                }

                return this.finish(manifests, results, '');
            }

            const archives = new Map<string, PackedArchive>();
            let validationFailed = false;
            for (const [index, manifest] of unpublished.entries()) {
                const problems: string[] = this.prepare(manifest, join(workDirectory, String(index)), archives);
                if (problems.length > 0) {
                    validationFailed = true;
                    results.set(
                        manifest.name,
                        this.result(manifest, 'failed', `Validation failed. ${problems.join(' ')}`),
                    );
                }
            }
            if (validationFailed) {
                return this.finish(manifests, results, 'Not published because another package failed validation.');
            }

            return await this.publishValidated(manifests, unpublished, archives, results);
        } finally {
            rmSync(workDirectory, { recursive: true, force: true });
        }
    }

    /** Publishes each validated archive in order and stops at the first failure. */
    private async publishValidated(
        manifests: PackageManifest[],
        unpublished: PackageManifest[],
        archives: Map<string, PackedArchive>,
        results: Map<string, PublishResult>,
    ): Promise<PublishReport> {
        for (const manifest of unpublished) {
            const archive: PackedArchive | undefined = archives.get(manifest.name);
            if (archive === undefined) {
                continue;
            }
            try {
                this.registry.publish(archive.path);
            } catch (error) {
                results.set(manifest.name, this.result(manifest, 'failed', `Publication failed. ${describe(error)}`));

                return this.finish(manifests, results, 'Not attempted because an earlier publication failed.');
            }
            const problem: string | null = await this.confirm(manifest, archive);
            if (problem !== null) {
                results.set(manifest.name, this.result(manifest, 'failed', `Published, but ${problem}`));

                return this.finish(manifests, results, 'Not attempted because an earlier publication failed.');
            }
            results.set(manifest.name, this.result(manifest, 'published', 'Published and verified in the registry.'));
        }

        return this.finish(manifests, results, '');
    }

    /** Packs, validates and installs one package, returning its problems. */
    private prepare(manifest: PackageManifest, directory: string, archives: Map<string, PackedArchive>): string[] {
        mkdirSync(directory, { recursive: true });
        const pack: CommandResult = this.npm.run(
            ['pack', '--workspace', manifest.name, '--pack-destination', directory, '--json'],
            this.root,
        );
        const filename: string | null = pack.succeeded ? readPackedFilename(pack.stdout) : null;
        if (filename === null) {
            return [`Packing failed. ${pack.output.slice(-1500)}`];
        }
        const path: string = join(directory, filename);
        const bytes: Buffer = readFileSync(path);

        const problems: string[] = this.validator.validate({
            archive: bytes,
            name: manifest.name,
            version: manifest.version,
        });
        if (problems.length > 0) {
            return problems;
        }
        archives.set(manifest.name, { path, bytes });

        return this.installVerifier.verify({
            tarballPath: path,
            name: manifest.name,
            subpaths: manifest.readExportSubpaths(),
        });
    }

    /** Waits until the registry serves the version with the integrity of the local archive, or returns the reason it does not. */
    private async confirm(manifest: PackageManifest, archive: PackedArchive): Promise<string | null> {
        const expected = `sha512-${createHash('sha512').update(archive.bytes).digest('base64')}`;
        let reason = 'the registry did not serve the version.';
        for (let attempt = 1; attempt <= this.verificationAttempts; attempt++) {
            try {
                const integrity: string | null = this.registry.readIntegrity(manifest.name, manifest.version);
                if (integrity === expected) {
                    return null;
                }
                if (integrity !== null) {
                    return 'the registry integrity differs from the archive.';
                }
            } catch (error) {
                reason = `the registry read failed. ${describe(error)}`;
            }
            if (attempt < this.verificationAttempts) {
                await sleep(this.verificationDelayMs);
            }
        }

        return reason;
    }

    /** Adds a failed result with the reason for every package that has none, then builds the report. */
    private finish(manifests: PackageManifest[], results: Map<string, PublishResult>, reason: string): PublishReport {
        return new PublishReport(
            manifests.map(
                (manifest) => results.get(manifest.name) ?? this.result(manifest, 'failed', reason || 'Not attempted.'),
            ),
        );
    }

    /** Creates the result of one package. */
    private result(manifest: PackageManifest, status: PublishStatus, detail: string): PublishResult {
        return new PublishResult({ name: manifest.name, version: manifest.version, status, detail });
    }
}

/** Describes an error with its registry category when it has one. */
function describe(error: unknown): string {
    if (error instanceof RegistryError) {
        return `(${error.kind}) ${error.message}`;
    }

    return error instanceof Error ? error.message : String(error);
}

/** Reads the archive filename from the JSON that `npm pack --json` prints. */
function readPackedFilename(stdout: string): string | null {
    try {
        const parsed: unknown = JSON.parse(stdout);
        const first: unknown = Array.isArray(parsed) ? parsed[0] : undefined;
        const filename: unknown = isRecord(first) ? first['filename'] : undefined;

        return typeof filename === 'string' ? filename : null;
    } catch {
        return null;
    }
}
