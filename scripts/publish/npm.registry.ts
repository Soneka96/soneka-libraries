import type { CommandResult } from './command-result.value-object.ts';
import { REGISTRY_URL } from './constants.ts';
import type { IRegistry, RegistryVersionState } from './i_registry.ts';
import type { NpmCommand } from './npm.command.ts';
import { RegistryError, type RegistryFailureKind } from './registry.error.ts';

/** Output that npm prints when a package version does not exist. */
const NOT_FOUND_PATTERN = /\bE404\b/;

/** Output that npm prints when the registry refuses a duplicate version, which authentication does not cause. */
const DUPLICATE_PATTERN = /previously published|cannot publish over/i;

/** Output that npm prints when authentication or trusted publishing fails. */
const AUTHENTICATION_PATTERN = /\b(?:E401|E403|ENEEDAUTH)\b|OIDC|trusted publish|unable to authenticate|need auth/i;

/** Maximum characters of npm output that an error message keeps. */
const MAX_MESSAGE_LENGTH = 1500;

/** Reads and writes the public npm registry through the npm command line. */
export class NpmRegistry implements IRegistry {
    /** Runs npm. */
    private readonly npm: NpmCommand;

    /** Directory that npm runs in. */
    private readonly workingDirectory: string;

    /** Creates a registry client for {@link REGISTRY_URL}. */
    constructor(npm: NpmCommand, workingDirectory: string) {
        this.npm = npm;
        this.workingDirectory = workingDirectory;
    }

    /** Reports an exact version as published, or as unpublished only on a registry not-found answer. */
    public view(name: string, version: string): RegistryVersionState {
        const result: CommandResult = this.queryRegistry(`${name}@${version}`, 'version');
        if (result.succeeded) {
            return 'published';
        }
        if (NOT_FOUND_PATTERN.test(result.output)) {
            return 'unpublished';
        }

        throw this.createError('registry', result);
    }

    /** Publishes the archive as a public package and classifies a failure. */
    public publish(tarballPath: string): void {
        const result: CommandResult = this.npm.run(
            ['publish', tarballPath, '--access', 'public', '--registry', REGISTRY_URL],
            this.workingDirectory,
        );
        if (!result.succeeded) {
            throw this.createError('publish', result);
        }
    }

    /** Returns the registry integrity of a version, or `null` when the registry reports not found. */
    public readIntegrity(name: string, version: string): string | null {
        const result: CommandResult = this.queryRegistry(`${name}@${version}`, 'dist.integrity');
        if (result.succeeded) {
            const parsed: unknown = JSON.parse(result.stdout);

            return typeof parsed === 'string' ? parsed : null;
        }
        if (NOT_FOUND_PATTERN.test(result.output)) {
            return null;
        }

        throw this.createError('registry', result);
    }

    /** Runs `npm view` with a fresh registry read so that a cached answer never hides a publication. */
    private queryRegistry(spec: string, field: string): CommandResult {
        return this.npm.run(
            ['view', spec, field, '--json', '--prefer-online', '--registry', REGISTRY_URL],
            this.workingDirectory,
        );
    }

    /** Builds an error whose category reflects authentication failures in the npm output. */
    private createError(fallback: RegistryFailureKind, result: CommandResult): RegistryError {
        const output: string = result.output;
        const authentication: boolean = AUTHENTICATION_PATTERN.test(output) && !DUPLICATE_PATTERN.test(output);
        const kind: RegistryFailureKind = authentication ? 'authentication' : fallback;

        return new RegistryError(kind, output.slice(0, MAX_MESSAGE_LENGTH) || 'npm produced no output');
    }
}
