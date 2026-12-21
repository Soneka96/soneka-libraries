import type { ErrorClassification, LogOutcome } from '#src/constants/enums';

/**
 * Bounded diagnostic facts about an unexpected failure.
 *
 * It carries no error name, message or stack, and no request body, URL, header or identity, because any of them may
 * hold private data.
 */
export class ErrorLogEntry {
    /** Name of the failed operation, such as an HTTP method and route pattern, never a caller-supplied path. */
    public readonly operation: string;
    /** Outcome of the operation. */
    public readonly outcome: LogOutcome;
    /** Random value that identifies this log entry. */
    public readonly correlationId: string;
    /** Kind of the thrown value. */
    public readonly errorClassification: ErrorClassification;

    /** Creates one entry from its bounded values. */
    public constructor({
        operation,
        outcome,
        correlationId,
        errorClassification,
    }: {
        operation: string;
        outcome: LogOutcome;
        correlationId: string;
        errorClassification: ErrorClassification;
    }) {
        this.operation = operation;
        this.outcome = outcome;
        this.correlationId = correlationId;
        this.errorClassification = errorClassification;
    }
}
