/** A value that is not an Error was thrown. The value is discarded because it may hold private data. */
export class NonErrorThrownError extends Error {
    /** Stands in for the thrown value. */
    public constructor() {
        super('A value that is not an Error was thrown.');
        this.name = 'NonErrorThrownError';
    }
}
