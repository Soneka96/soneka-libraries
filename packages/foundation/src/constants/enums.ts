// #region Diagnostic logging

/**
 * The only descriptions of an unexpected failure that may be logged.
 *
 * Each one is chosen from the kind of the thrown value. Nothing is copied from it, because its name, message and
 * stack are all writable text that may hold private data.
 */
export enum ErrorClassification {
    /** Several failures reported together. */
    AggregateError = 'AggregateError',
    /** A failure of the global eval function. */
    EvalError = 'EvalError',
    /** A value outside its allowed range. */
    RangeError = 'RangeError',
    /** A reference to a binding that does not exist. */
    ReferenceError = 'ReferenceError',
    /** Text that could not be parsed. */
    SyntaxError = 'SyntaxError',
    /** A value of an unusable type. */
    TypeError = 'TypeError',
    /** A malformed URI operation. */
    UriError = 'URIError',
    /** A thrown value that is not an Error. */
    NonError = 'NonError',
    /** Any other Error, including every custom class that extends Error directly. */
    Error = 'Error',
    /** A runtime schema that rejected a value which the application trusted it to accept. */
    SchemaError = 'SchemaError',
}

/** What a logged operation ended with. */
export enum LogOutcome {
    /** The operation failed in a way no code expected. */
    UnexpectedError = 'unexpected-error',
}

// #endregion
