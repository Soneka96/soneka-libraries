import { describe, expect, it } from 'vitest';

import { PublishReport } from '../../scripts/publish/publish-report.ts';
import { PublishResult } from '../../scripts/publish/publish-result.value-object.ts';

/** Creates a result for the report tests. */
function result(name: string, status: 'published' | 'skipped' | 'failed', detail: string): PublishResult {
    return new PublishResult({ name, version: '0.1.0', status, detail });
}

describe('PublishReport.hasFailures behaves correctly', () => {
    it('hasFailures is true when any package failed', () => {
        const report = new PublishReport([result('a', 'published', ''), result('b', 'failed', '')]);

        expect(report.hasFailures).toBe(true);
    });

    it('hasFailures is false when every package was published or skipped', () => {
        const report = new PublishReport([result('a', 'published', ''), result('b', 'skipped', '')]);

        expect(report.hasFailures).toBe(false);
    });
});

describe('PublishReport.render() behaves correctly', () => {
    it('render() counts each status and lists every package with a table-safe detail', () => {
        const report = new PublishReport([
            result('a', 'published', 'ok'),
            result('b', 'skipped', 'already'),
            result('c', 'failed', 'bad | pipe\nnewline'),
        ]);

        const markdown = report.render();

        expect(markdown).toContain('Published: 1. Skipped: 1. Failed: 1.');
        expect(markdown).toContain('| c | 0.1.0 | failed | bad / pipe newline |');
    });
});
