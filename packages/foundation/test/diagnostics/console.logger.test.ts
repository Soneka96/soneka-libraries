import { afterEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import { ErrorClassification, LogOutcome } from '#src/constants/enums';
import { ConsoleLogger } from '#src/diagnostics/console.logger';
import { ErrorLogEntry } from '#src/diagnostics/error-log-entry.value-object';

/** Correlation identifier of the logged entries. */
const CORRELATION_ID: string = '00000000-0000-4000-8000-000000000000';

/** Builds one synthetic log entry. */
function buildEntry(): ErrorLogEntry {
    return new ErrorLogEntry({
        operation: 'GET /health',
        outcome: LogOutcome.UnexpectedError,
        correlationId: CORRELATION_ID,
        errorClassification: ErrorClassification.Error,
    });
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe('Method error() behaves correctly', () => {
    it('Method error() writes one JSON line with level error and the declared entry fields', () => {
        const consoleErrorSpy: MockInstance<typeof console.error> = vi
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        new ConsoleLogger().error(buildEntry());

        expect(consoleErrorSpy.mock.calls).toEqual([
            [
                '{"level":"error","operation":"GET /health","outcome":"unexpected-error",' +
                    `"correlationId":"${CORRELATION_ID}","errorClassification":"Error"}`,
            ],
        ]);
    });

    it('Method error() writes no field that the entry does not declare', () => {
        const consoleErrorSpy: MockInstance<typeof console.error> = vi
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        new ConsoleLogger().error(Object.assign(buildEntry(), { email: 'owner@example.test' }));

        expect(String(consoleErrorSpy.mock.calls[0]?.[0])).not.toContain('owner@example.test');
    });
});
