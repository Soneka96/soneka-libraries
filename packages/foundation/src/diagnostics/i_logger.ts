import type { ErrorLogEntry } from './error-log-entry.value-object.ts';

/** Structured diagnostic logging. */
export interface ILogger {
    /** Records one unexpected failure. */
    error(entry: ErrorLogEntry): void;
}
