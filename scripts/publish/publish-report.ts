import type { PublishResult } from './publish-result.value-object.ts';

/** Collects the outcomes of a publication run and renders them as a Markdown report. */
export class PublishReport {
    /** Outcomes in package order. */
    public readonly results: readonly PublishResult[];

    /** Creates a report. */
    constructor(results: readonly PublishResult[]) {
        this.results = results;
    }

    /** Whether any package failed. */
    public get hasFailures(): boolean {
        return this.results.some((result) => result.status === 'failed');
    }

    /** Renders a table with a count of published, skipped and failed packages. */
    public render(): string {
        const count = (status: string): number => this.results.filter((result) => result.status === status).length;
        const rows: string[] = this.results.map(
            (result) =>
                `| ${result.name} | ${result.version} | ${result.status} | ${result.detail.replace(/\s+/g, ' ').replaceAll('|', '/')} |`,
        );

        return [
            '## npm publication',
            '',
            `Published: ${count('published')}. Skipped: ${count('skipped')}. Failed: ${count('failed')}.`,
            '',
            '| Package | Version | Status | Detail |',
            '| --- | --- | --- | --- |',
            ...rows,
            '',
        ].join('\n');
    }
}
