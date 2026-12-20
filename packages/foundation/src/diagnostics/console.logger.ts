import type { ErrorLogEntry } from './error-log-entry.value-object.ts';
import type { ILogger } from './i_logger.ts';

/** Writes one JSON line per entry to the console error stream. */
export class ConsoleLogger implements ILogger {
    /** Implements {@link ILogger.error}. Only the declared fields are written. */
    public error({ operation, outcome, correlationId, errorClassification }: ErrorLogEntry): void {
        console.error(JSON.stringify({ level: 'error', operation, outcome, correlationId, errorClassification }));
    }
}
