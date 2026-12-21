import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { describe, expect, it, vi, type MockInstance } from 'vitest';

import { ArchiveValidator } from '../../scripts/publish/archive.validator.ts';
import type { IRegistry, RegistryVersionState } from '../../scripts/publish/i_registry.ts';
import { InstallVerifier } from '../../scripts/publish/install.verifier.ts';
import { PackagePublisher } from '../../scripts/publish/package-publisher.ts';
import type { PublishReport } from '../../scripts/publish/publish-report.ts';
import { RegistryError } from '../../scripts/publish/registry.error.ts';
import { TarballReader } from '../../scripts/publish/tarball.reader.ts';
import { FakeNpmCommand } from '../support/fake-npm.command.ts';
import { buildWorkspace, FIXTURE_LICENSE, validPackageFiles } from '../support/publish-workspace.builder.ts';

vi.setConfig({ testTimeout: 120_000 });

const NAMES: readonly string[] = ['@soneka/alpha', '@soneka/beta', '@soneka/gamma'];

/** Registry double that keeps published archives in memory and fails on request. */
class FakeRegistry implements IRegistry {
    /** Integrity of each published `name@version`. */
    public readonly published = new Map<string, string>();

    /** Archive paths that were published, in order. */
    public readonly publishedPaths: string[] = [];

    /** Failure that every `view` call throws, when set. */
    public viewFailure: RegistryError | null = null;

    /** Failure that the publication of the named package throws. */
    public publishFailures = new Map<string, RegistryError>();

    /** Integrity that replaces the real one for every read, when set. */
    public integrityOverride: string | null = null;

    /** Number of integrity reads that answer "not found" before the version appears. */
    public missingReads = 0;

    /** Marks a version as already published. */
    public preload(name: string, version: string): void {
        this.published.set(`${name}@${version}`, 'sha512-existing');
    }

    /** Reports the version state or throws the configured failure. */
    public view(name: string, version: string): RegistryVersionState {
        if (this.viewFailure !== null) {
            throw this.viewFailure;
        }

        return this.published.has(`${name}@${version}`) ? 'published' : 'unpublished';
    }

    /** Records the archive or throws the failure configured for its package. */
    public publish(tarballPath: string): void {
        const filename = tarballPath.split(/[\\/]/).pop() ?? '';
        const name = `@soneka/${filename.replace(/^soneka-/, '').replace(/-\d.*$/, '')}`;
        const failure = this.publishFailures.get(name);
        if (failure !== undefined) {
            throw failure;
        }
        const bytes = readFileSync(tarballPath);
        this.published.set(`${name}@0.1.0`, `sha512-${createHash('sha512').update(bytes).digest('base64')}`);
        this.publishedPaths.push(tarballPath);
    }

    /** Returns the stored integrity, the override or `null` while reads are configured as missing. */
    public readIntegrity(name: string, version: string): string | null {
        if (this.missingReads > 0) {
            this.missingReads -= 1;

            return null;
        }

        return this.integrityOverride ?? this.published.get(`${name}@${version}`) ?? null;
    }
}

/** Builds a workspace of the three packages with file overrides per package, where `null` removes a file. */
function workspace(overrides: Record<string, Record<string, string | null>> = {}): string {
    const packages: Record<string, Record<string, string>> = {};
    for (const name of NAMES) {
        const directory = name.slice('@soneka/'.length);
        const files = validPackageFiles(name, '0.1.0');
        for (const [path, content] of Object.entries(overrides[directory] ?? {})) {
            if (content === null) {
                delete files[path];
            } else {
                files[path] = content;
            }
        }
        packages[directory] = files;
    }

    return buildWorkspace(packages);
}

/** Creates a publisher with real validation, an in-process build and pack, and a clean-install double. */
function createPublisher(
    registry: FakeRegistry,
    root: string,
    installProblems: string[] = [],
): { publisher: PackagePublisher; verifySpy: MockInstance<InstallVerifier['verify']> } {
    const npm = new FakeNpmCommand();
    const installVerifier = new InstallVerifier(npm);
    const verifySpy = vi.spyOn(installVerifier, 'verify').mockReturnValue(installProblems);
    const publisher = new PackagePublisher({
        registry,
        npm,
        validator: new ArchiveValidator(new TarballReader(), FIXTURE_LICENSE),
        installVerifier,
        root,
        verificationAttempts: 3,
        verificationDelayMs: 0,
    });

    return { publisher, verifySpy };
}

/** Returns the status of each package in report order. */
function statuses(report: PublishReport): string[] {
    return report.results.map((result) => result.status);
}

describe('PackagePublisher.publishAll() behaves correctly', () => {
    it('publishAll() skips every version that the registry already holds without packing', async () => {
        const registry = new FakeRegistry();
        NAMES.forEach((name) => registry.preload(name, '0.1.0'));
        const { publisher, verifySpy } = createPublisher(registry, workspace());

        const report = await publisher.publishAll();

        expect(statuses(report)).toEqual(['skipped', 'skipped', 'skipped']);
        expect(registry.publishedPaths).toEqual([]);
        expect(verifySpy).not.toHaveBeenCalled();
        expect(report.hasFailures).toBe(false);
    });

    it('publishAll() publishes each unpublished version and verifies its integrity', async () => {
        const registry = new FakeRegistry();
        const { publisher, verifySpy } = createPublisher(registry, workspace());

        const report = await publisher.publishAll();

        expect(statuses(report)).toEqual(['published', 'published', 'published']);
        expect(registry.publishedPaths).toHaveLength(3);
        expect(verifySpy).toHaveBeenCalledTimes(3);
    });

    it('publishAll() publishes only the unpublished packages when versions are independent', async () => {
        const registry = new FakeRegistry();
        registry.preload('@soneka/beta', '0.1.0');
        const { publisher } = createPublisher(registry, workspace());

        const report = await publisher.publishAll();

        expect(statuses(report)).toEqual(['published', 'skipped', 'published']);
    });

    it('publishAll() fails the run on a registry error and publishes nothing', async () => {
        const registry = new FakeRegistry();
        registry.viewFailure = new RegistryError('registry', 'npm error code ETIMEDOUT');
        const { publisher } = createPublisher(registry, workspace());

        const report = await publisher.publishAll();

        expect(statuses(report)).toEqual(['failed', 'failed', 'failed']);
        expect(report.results[0]?.detail).toContain('(registry)');
        expect(registry.publishedPaths).toEqual([]);
    });

    it('publishAll() publishes nothing when one archive is invalid, and reports why', async () => {
        const registry = new FakeRegistry();
        const { publisher } = createPublisher(registry, workspace({ beta: { 'dist/index.js.map': '{}' } }));

        const report = await publisher.publishAll();

        expect(statuses(report)).toEqual(['failed', 'failed', 'failed']);
        expect(report.results[1]?.detail).toContain('Forbidden file: package/dist/index.js.map');
        expect(report.results[0]?.detail).toContain('another package failed validation');
        expect(registry.publishedPaths).toEqual([]);
    });

    it('publishAll() publishes nothing when the clean installation fails', async () => {
        const registry = new FakeRegistry();
        const { publisher } = createPublisher(registry, workspace(), ['Clean installation failed: boom']);

        const report = await publisher.publishAll();

        expect(statuses(report)).toEqual(['failed', 'failed', 'failed']);
        expect(report.results[0]?.detail).toContain('Clean installation failed');
        expect(registry.publishedPaths).toEqual([]);
    });

    it('publishAll() stops on a missing Trusted Publisher configuration and reports the remaining packages', async () => {
        const registry = new FakeRegistry();
        registry.publishFailures.set('@soneka/beta', new RegistryError('authentication', 'OIDC token exchange error'));
        const { publisher } = createPublisher(registry, workspace());

        const report = await publisher.publishAll();

        expect(statuses(report)).toEqual(['published', 'failed', 'failed']);
        expect(report.results[1]?.detail).toContain('(authentication)');
        expect(report.results[2]?.detail).toContain('earlier publication failed');
    });

    it('publishAll() resumes after a partial publication and skips what the first run published', async () => {
        const registry = new FakeRegistry();
        const root = workspace();
        registry.publishFailures.set('@soneka/beta', new RegistryError('publish', 'npm error code E500'));
        const first = await createPublisher(registry, root).publisher.publishAll();
        registry.publishFailures.clear();

        const second = await createPublisher(registry, root).publisher.publishAll();

        expect(statuses(first)).toEqual(['published', 'failed', 'failed']);
        expect(statuses(second)).toEqual(['skipped', 'published', 'published']);
    });

    it('publishAll() skips every package when the workflow runs again after a complete publication', async () => {
        const registry = new FakeRegistry();
        const root = workspace();
        await createPublisher(registry, root).publisher.publishAll();

        const repeat = await createPublisher(registry, root).publisher.publishAll();

        expect(statuses(repeat)).toEqual(['skipped', 'skipped', 'skipped']);
        expect(registry.publishedPaths).toHaveLength(3);
    });

    it('publishAll() fails a package whose registry integrity differs from its archive', async () => {
        const registry = new FakeRegistry();
        registry.integrityOverride = `sha512-${Buffer.from('other').toString('base64')}`;
        const { publisher } = createPublisher(registry, workspace());

        const report = await publisher.publishAll();

        expect(report.results[0]?.status).toBe('failed');
        expect(report.results[0]?.detail).toContain('Published, but the registry integrity differs');
    });

    it('publishAll() waits for a version that the registry serves after a delay', async () => {
        const registry = new FakeRegistry();
        registry.missingReads = 2;
        const { publisher } = createPublisher(registry, workspace());

        const report = await publisher.publishAll();

        expect(statuses(report)).toEqual(['published', 'published', 'published']);
    });

    it('publishAll() fails a package that the registry never serves after publication', async () => {
        const registry = new FakeRegistry();
        registry.missingReads = 100;
        const { publisher } = createPublisher(registry, workspace());

        const report = await publisher.publishAll();

        expect(report.results[0]?.detail).toContain('Published, but the registry did not serve the version');
    });
});
