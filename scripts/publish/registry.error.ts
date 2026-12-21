/** Category of a registry failure. */
export type RegistryFailureKind = 'registry' | 'authentication' | 'publish';

/** Signals that the npm registry rejected or could not answer a request. */
export class RegistryError extends Error {
    /** Category that lets the report separate network, authentication and publication failures. */
    public readonly kind: RegistryFailureKind;

    /** Creates an error of the category with the bounded registry output as its message. */
    constructor(kind: RegistryFailureKind, message: string) {
        super(message);
        this.name = 'RegistryError';
        this.kind = kind;
    }
}
