import { describe, expect, it, vi, type MockInstance } from 'vitest';

import { CommandResult } from '../../scripts/publish/command-result.value-object.ts';
import { NpmCommand } from '../../scripts/publish/npm.command.ts';
import { NpmRegistry } from '../../scripts/publish/npm.registry.ts';
import { RegistryError } from '../../scripts/publish/registry.error.ts';

/** Creates a registry whose npm command returns the given result. */
function registryReturning(result: CommandResult): { registry: NpmRegistry; runSpy: MockInstance<NpmCommand['run']> } {
    const npm = new NpmCommand();
    const runSpy = vi.spyOn(npm, 'run').mockReturnValue(result);

    return { registry: new NpmRegistry(npm, '.'), runSpy };
}

/** Creates a failed command result with the output. */
function failure(output: string): CommandResult {
    return new CommandResult({ status: 1, stdout: '', stderr: output });
}

describe('NpmRegistry.view() behaves correctly', () => {
    it('view() reports a version as published when npm succeeds', () => {
        const { registry, runSpy } = registryReturning(new CommandResult({ status: 0, stdout: '"0.1.0"', stderr: '' }));

        expect(registry.view('@soneka/alpha', '0.1.0')).toBe('published');
        expect(runSpy.mock.calls[0]?.[0]).toContain('@soneka/alpha@0.1.0');
    });

    it('view() reports a version as unpublished only on a not-found answer', () => {
        const { registry } = registryReturning(failure('npm error code E404'));

        expect(registry.view('@soneka/alpha', '0.1.0')).toBe('unpublished');
    });

    it('view() throws a registry error on a network failure instead of treating it as unpublished', () => {
        const { registry } = registryReturning(failure('npm error code ENOTFOUND'));

        expect(() => registry.view('@soneka/alpha', '0.1.0')).toThrow(RegistryError);
        expect(() => registry.view('@soneka/alpha', '0.1.0')).toThrow(expect.objectContaining({ kind: 'registry' }));
    });

    it('view() classifies a server error as a registry failure', () => {
        const { registry } = registryReturning(failure('npm error code E503'));

        expect(() => registry.view('@soneka/alpha', '0.1.0')).toThrow(expect.objectContaining({ kind: 'registry' }));
    });

    it('view() classifies an authentication refusal as an authentication failure', () => {
        const { registry } = registryReturning(failure('npm error code E401'));

        expect(() => registry.view('@soneka/alpha', '0.1.0')).toThrow(
            expect.objectContaining({ kind: 'authentication' }),
        );
    });
});

describe('NpmRegistry.publish() behaves correctly', () => {
    it('publish() passes the archive with public access and the npm registry', () => {
        const { registry, runSpy } = registryReturning(new CommandResult({ status: 0, stdout: '', stderr: '' }));

        registry.publish('a.tgz');

        expect(runSpy.mock.calls[0]?.[0]).toEqual([
            'publish',
            'a.tgz',
            '--access',
            'public',
            '--registry',
            'https://registry.npmjs.org/',
        ]);
    });

    it('publish() classifies a missing Trusted Publisher configuration as an authentication failure', () => {
        const { registry } = registryReturning(
            failure('npm error code E404\nnpm error OIDC token exchange error - package not found'),
        );

        expect(() => registry.publish('a.tgz')).toThrow(expect.objectContaining({ kind: 'authentication' }));
    });

    it('publish() classifies a missing login as an authentication failure', () => {
        const { registry } = registryReturning(failure('npm error code ENEEDAUTH'));

        expect(() => registry.publish('a.tgz')).toThrow(expect.objectContaining({ kind: 'authentication' }));
    });

    it('publish() classifies a refused duplicate version as a publication failure', () => {
        const { registry } = registryReturning(
            failure('npm error code E403\nnpm error You cannot publish over the previously published versions: 0.1.0.'),
        );

        expect(() => registry.publish('a.tgz')).toThrow(expect.objectContaining({ kind: 'publish' }));
    });
});

describe('NpmRegistry.readIntegrity() behaves correctly', () => {
    it('readIntegrity() returns the integrity string that the registry reports', () => {
        const { registry } = registryReturning(new CommandResult({ status: 0, stdout: '"sha512-abc"', stderr: '' }));

        expect(registry.readIntegrity('@soneka/alpha', '0.1.0')).toBe('sha512-abc');
    });

    it('readIntegrity() returns null when the version is not found', () => {
        const { registry } = registryReturning(failure('npm error code E404'));

        expect(registry.readIntegrity('@soneka/alpha', '0.1.0')).toBeNull();
    });

    it('readIntegrity() throws on any other registry failure', () => {
        const { registry } = registryReturning(failure('npm error code ETIMEDOUT'));

        expect(() => registry.readIntegrity('@soneka/alpha', '0.1.0')).toThrow(RegistryError);
    });
});
