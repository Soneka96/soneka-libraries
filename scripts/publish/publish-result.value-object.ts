/** Outcome category of one package in a publication run. */
export type PublishStatus = 'published' | 'skipped' | 'failed';

/** Holds the outcome of one package in a publication run. */
export class PublishResult {
    /** Package name. */
    public readonly name: string;

    /** Package version. */
    public readonly version: string;

    /** Outcome category. */
    public readonly status: PublishStatus;

    /** Human-readable reason for the outcome. */
    public readonly detail: string;

    /** Creates a result. */
    constructor(input: { name: string; version: string; status: PublishStatus; detail: string }) {
        this.name = input.name;
        this.version = input.version;
        this.status = input.status;
        this.detail = input.detail;
    }
}
