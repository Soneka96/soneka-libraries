/** Rejects a publication that GitHub Actions did not start from `main` by the repository owner. */
export class PublishEnvironmentGuard {
    /** Throws an error that lists every violated condition. */
    public assert(env: Readonly<Record<string, string | undefined>>): void {
        const violations: string[] = [];
        if (env['GITHUB_ACTIONS'] !== 'true') {
            violations.push('The run is not on GitHub Actions.');
        }
        if (env['GITHUB_EVENT_NAME'] !== 'workflow_dispatch') {
            violations.push('The run was not started manually.');
        }
        if (env['GITHUB_REF'] !== 'refs/heads/main') {
            violations.push('The run is not on the main branch.');
        }
        const actor: string = (env['GITHUB_TRIGGERING_ACTOR'] ?? '').toLowerCase();
        const owner: string = (env['GITHUB_REPOSITORY_OWNER'] ?? '').toLowerCase();
        if (actor === '' || actor !== owner) {
            violations.push('The actor is not the repository owner.');
        }
        if (violations.length > 0) {
            throw new Error(`Publication rejected: ${violations.join(' ')}`);
        }
    }
}
