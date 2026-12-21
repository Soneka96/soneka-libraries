import { describe, expect, it } from 'vitest';

import { PublishEnvironmentGuard } from '../../scripts/publish/publish-environment.guard.ts';

/** Environment of an authorized manual run from `main`. */
function authorizedEnvironment(): Record<string, string> {
    return {
        GITHUB_ACTIONS: 'true',
        GITHUB_EVENT_NAME: 'workflow_dispatch',
        GITHUB_REF: 'refs/heads/main',
        GITHUB_TRIGGERING_ACTOR: 'Soneka96',
        GITHUB_REPOSITORY_OWNER: 'soneka96',
    };
}

describe('PublishEnvironmentGuard.assert() behaves correctly', () => {
    it('assert() accepts a manual run from main by the owner, ignoring name case', () => {
        expect(() => new PublishEnvironmentGuard().assert(authorizedEnvironment())).not.toThrow();
    });

    it('assert() rejects a run from a branch other than main', () => {
        const env = { ...authorizedEnvironment(), GITHUB_REF: 'refs/heads/feature' };

        expect(() => new PublishEnvironmentGuard().assert(env)).toThrow('not on the main branch');
    });

    it('assert() rejects an actor who is not the repository owner', () => {
        const env = { ...authorizedEnvironment(), GITHUB_TRIGGERING_ACTOR: 'someone-else' };

        expect(() => new PublishEnvironmentGuard().assert(env)).toThrow('not the repository owner');
    });

    it('assert() rejects a run that has no actor', () => {
        const env = { ...authorizedEnvironment(), GITHUB_TRIGGERING_ACTOR: '' };

        expect(() => new PublishEnvironmentGuard().assert(env)).toThrow('not the repository owner');
    });

    it('assert() rejects a run that is outside GitHub Actions or not manual, naming every violation', () => {
        const env = { ...authorizedEnvironment(), GITHUB_ACTIONS: 'false', GITHUB_EVENT_NAME: 'push' };

        expect(() => new PublishEnvironmentGuard().assert(env)).toThrow(/not on GitHub Actions.*not started manually/);
    });
});
